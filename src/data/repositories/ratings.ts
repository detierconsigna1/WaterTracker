import { data } from '@/data/adapters';
import type {
  Household,
  Incident,
  RatingLevel,
  SessionUser,
  WaterRating,
} from '@/data/types';
import { AppError } from '@/data/types';
import {
  clusterAutoKey,
  heatFor,
  incidentCategoryForLevel,
  isProblemLevel,
  type HeatLevel,
  type PulseCounts,
} from '@/domain/pulse';
import { todayIso } from '@/lib/format';
import { newId } from '@/lib/id';
import { incidentsRepo } from './incidents';
import { puroksRepo } from './puroks';
import { settingsRepo } from './settings';

const DAY = 86_400_000;

export interface RatingInput {
  level: RatingLevel;
  note?: string | null;
}

export interface SubmitRatingResult {
  rating: WaterRating;
  incident: Incident | null;
}

export interface PurokTrendPoint extends PulseCounts {
  date: string;
  total: number;
  heat: HeatLevel;
}

const emptyCounts = (): PulseCounts => ({ clear: 0, cloudy: 0, bad: 0, none: 0 });

function addLevel(counts: PulseCounts, level: RatingLevel): void {
  if (level === 'clear') counts.clear += 1;
  else if (level === 'cloudy') counts.cloudy += 1;
  else if (level === 'bad_taste_smell') counts.bad += 1;
  else counts.none += 1;
}

const byNewest = (a: WaterRating, b: WaterRating) => b.createdAt.localeCompare(a.createdAt);

export const ratingsRepo = {
  todayForUser(userId: string): Promise<WaterRating[]> {
    return data.list<WaterRating>('water_ratings', {
      where: (rating) => rating.userId === userId && rating.ratingDate === todayIso(),
      limit: 1,
    });
  },

  todayForHousehold(householdId: string): Promise<WaterRating[]> {
    return data.list<WaterRating>('water_ratings', {
      where: (rating) => rating.householdId === householdId && rating.ratingDate === todayIso(),
      limit: 1,
    });
  },

  /** Today's ratings for the community feed, newest first. */
  recentForPurok(purokId: string, limit = 8): Promise<WaterRating[]> {
    return data.list<WaterRating>('water_ratings', {
      where: (rating) => rating.purokId === purokId && rating.ratingDate === todayIso(),
      sortBy: byNewest,
      limit,
    });
  },

  /** Daily counts for the 14-day sparkline, including days with no ratings. */
  async trendForPurok(purokId: string, days = 14): Promise<PurokTrendPoint[]> {
    const dates = Array.from({ length: days }, (_, index) =>
      todayIso(new Date(Date.now() - (days - 1 - index) * DAY)),
    );
    const start = dates[0];
    const rows = await data.list<WaterRating>('water_ratings', {
      where: (rating) =>
        rating.purokId === purokId && rating.ratingDate >= start && rating.ratingDate <= todayIso(),
    });

    const grouped = new Map<string, PulseCounts>();
    dates.forEach((date) => grouped.set(date, emptyCounts()));
    rows.forEach((rating) => {
      const counts = grouped.get(rating.ratingDate);
      if (counts) addLevel(counts, rating.level);
    });

    return dates.map((date) => {
      const counts = grouped.get(date) ?? emptyCounts();
      return {
        date,
        ...counts,
        total: counts.clear + counts.cloudy + counts.bad + counts.none,
        heat: heatFor(counts),
      };
    });
  },

  /**
   * One-tap daily rating, mirroring public.fn_submit_rating() and the
   * fn_rating_cluster() trigger. The household id, not the user id, enforces
   * one rating per day so two accounts in one home cannot double-report.
   */
  async submit(user: SessionUser, input: RatingInput): Promise<SubmitRatingResult> {
    if (!user.householdId || !user.purokId) {
      throw new AppError(
        'profile_incomplete',
        'Your account is not linked to a household and purok yet.',
      );
    }

    const householdId = user.householdId;
    const purokId = user.purokId;
    const note = input.note?.trim() || null;
    if (note && note.length > 240) {
      throw new AppError('note_too_long', 'Keep the note under 240 characters.');
    }

    const ratingDate = todayIso();
    const existing = await data.list<WaterRating>('water_ratings', {
      where: (rating) => rating.householdId === householdId && rating.ratingDate === ratingDate,
      limit: 1,
    });
    if (existing.length > 0) {
      throw new AppError('rated_today', 'This household already rated today.');
    }

    const [household, purok] = await Promise.all([
      data.get<Household>('households', householdId),
      puroksRepo.get(purokId),
    ]);
    if (!purok) {
      throw new AppError('profile_incomplete', 'The purok for this account could not be found.');
    }

    const now = new Date().toISOString();
    const rating: WaterRating = {
      id: newId(),
      householdId,
      userId: user.id,
      purokId,
      ratingDate,
      level: input.level,
      note,
      photoPath: null,
      gpsLat: household?.gpsLat ?? null,
      gpsLng: household?.gpsLng ?? null,
      createdVia: 'app',
      smsRaw: null,
      clientId: newId(),
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };
    const saved = await data.insert<WaterRating>('water_ratings', rating);

    let incident: Incident | null = null;
    if (isProblemLevel(input.level)) {
      const [windowHoursRaw, thresholdRaw] = await Promise.all([
        settingsRepo.number('pulse.cluster_window_hours', 6),
        settingsRepo.number('pulse.cluster_threshold', 3),
      ]);
      const windowHours = Math.max(1, Math.round(windowHoursRaw));
      const threshold = Math.max(2, Math.round(thresholdRaw));
      const since = new Date(Date.now() - windowHours * 3_600_000).toISOString();

      const cluster = await data.list<WaterRating>('water_ratings', {
        where: (row) =>
          row.purokId === purokId && row.level === input.level && row.createdAt >= since,
      });
      const householdCount = new Set(cluster.map((row) => row.householdId)).size;
      const category = incidentCategoryForLevel(input.level);

      if (category && householdCount >= threshold) {
        incident = await incidentsRepo.createProbable({
          purok,
          category,
          urgency: input.level === 'no_supply' ? 'high' : 'medium',
          description:
            `Probable incident auto-detected: ${householdCount} households in ${purok.name} ` +
            `reported ${input.level.replace(/_/g, ' ')} water within ${windowHours} hours.`,
          autoKey: clusterAutoKey(purok.id, category, Date.now(), windowHours),
        });
      }
    }

    return { rating: saved, incident };
  },
};

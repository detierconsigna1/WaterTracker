Add-Type -AssemblyName System.Drawing
function New-Icon($size, $path, $maskable) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.Clear([System.Drawing.Color]::Transparent)

  $pad = if ($maskable) { 0 } else { [int]($size * 0.05) }
  $r = if ($maskable) { 0 } else { [int]($size * 0.22) }
  $rect = New-Object System.Drawing.Rectangle($pad, $pad, ($size - 2*$pad), ($size - 2*$pad))
  $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, [System.Drawing.ColorTranslator]::FromHtml("#23A4DE"), [System.Drawing.ColorTranslator]::FromHtml("#0271AE"), 45)
  if ($r -gt 0) {
    $gp = New-Object System.Drawing.Drawing2D.GraphicsPath
    $d = 2*$r
    $gp.AddArc($rect.X, $rect.Y, $d, $d, 180, 90)
    $gp.AddArc(($rect.Right - $d), $rect.Y, $d, $d, 270, 90)
    $gp.AddArc(($rect.Right - $d), ($rect.Bottom - $d), $d, $d, 0, 90)
    $gp.AddArc($rect.X, ($rect.Bottom - $d), $d, $d, 90, 90)
    $gp.CloseFigure()
    $g.FillPath($brush, $gp)
  } else {
    $g.FillRectangle($brush, $rect)
  }

  # droplet
  $scale = if ($maskable) { 0.50 } else { 0.60 }
  $cx = $size / 2.0
  $top = $size * (0.5 - $scale/2.0)
  $h = $size * $scale
  $w = $h * 0.78
  $gp2 = New-Object System.Drawing.Drawing2D.GraphicsPath
  $gp2.AddBezier([single]$cx, [single]$top,
                 [single]($cx + $w*0.55), [single]($top + $h*0.52),
                 [single]($cx + $w*0.5), [single]($top + $h*0.98),
                 [single]$cx, [single]($top + $h*0.98))
  $gp2.AddBezier([single]$cx, [single]($top + $h*0.98),
                 [single]($cx - $w*0.5), [single]($top + $h*0.98),
                 [single]($cx - $w*0.55), [single]($top + $h*0.52),
                 [single]$cx, [single]$top)
  $gp2.CloseFigure()
  $white = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(245,255,255,255))
  $g.FillPath($white, $gp2)

  # wave inside droplet
  $penW = [Math]::Max(2.0, $size * 0.045)
  $pen = New-Object System.Drawing.Pen ([System.Drawing.ColorTranslator]::FromHtml("#0288D1")), $penW
  $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $wy = $top + $h * 0.62
  $pts = @(
    (New-Object System.Drawing.PointF([single]($cx - $w*0.34), [single]$wy)),
    (New-Object System.Drawing.PointF([single]($cx - $w*0.10), [single]($wy - $h*0.13))),
    (New-Object System.Drawing.PointF([single]($cx + $w*0.14), [single]($wy + $h*0.06))),
    (New-Object System.Drawing.PointF([single]($cx + $w*0.34), [single]($wy - $h*0.08)))
  )
  $g.DrawCurve($pen, $pts, 0.5)

  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}
New-Icon 192 "D:\TRICODYN\public\icons\icon-192.png" $false
New-Icon 512 "D:\TRICODYN\public\icons\icon-512.png" $false
New-Icon 512 "D:\TRICODYN\public\icons\icon-512-maskable.png" $true
New-Icon 180 "D:\TRICODYN\public\icons\apple-touch-icon.png" $true
Write-Output "icons written"

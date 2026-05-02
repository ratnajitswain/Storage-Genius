Add-Type -AssemblyName System.Drawing

$W = 1200
$H = 630
$bmp = New-Object System.Drawing.Bitmap $W, $H
$g   = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode      = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.InterpolationMode  = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.TextRenderingHint  = [System.Drawing.Text.TextRenderingHint]::ClearTypeGridFit
$g.PixelOffsetMode    = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

# Background — dark with vignette
$bgRect = New-Object System.Drawing.Rectangle 0, 0, $W, $H
$bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    (New-Object System.Drawing.Point 0, 0),
    (New-Object System.Drawing.Point $W, $H),
    [System.Drawing.Color]::FromArgb(255, 12, 12, 22),
    [System.Drawing.Color]::FromArgb(255, 6, 6, 14)
)
$g.FillRectangle($bgBrush, $bgRect)

# Glow blob top-right
$glow = New-Object System.Drawing.Drawing2D.GraphicsPath
$glow.AddEllipse(750, -200, 700, 700)
$glowBrush = New-Object System.Drawing.Drawing2D.PathGradientBrush $glow
$glowBrush.CenterColor = [System.Drawing.Color]::FromArgb(110, 124, 58, 237)
$glowBrush.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 124, 58, 237))
$g.FillPath($glowBrush, $glow)

$glow2 = New-Object System.Drawing.Drawing2D.GraphicsPath
$glow2.AddEllipse(-250, 250, 700, 700)
$glow2Brush = New-Object System.Drawing.Drawing2D.PathGradientBrush $glow2
$glow2Brush.CenterColor = [System.Drawing.Color]::FromArgb(80, 79, 70, 229)
$glow2Brush.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 79, 70, 229))
$g.FillPath($glow2Brush, $glow2)

# Logo badge (left)
$logoSize = 220
$logoX = 80
$logoY = ($H - $logoSize) / 2 - 30
$radius = 50
$path = New-Object System.Drawing.Drawing2D.GraphicsPath
$path.AddArc($logoX, $logoY, $radius * 2, $radius * 2, 180, 90)
$path.AddArc($logoX + $logoSize - $radius * 2, $logoY, $radius * 2, $radius * 2, 270, 90)
$path.AddArc($logoX + $logoSize - $radius * 2, $logoY + $logoSize - $radius * 2, $radius * 2, $radius * 2, 0, 90)
$path.AddArc($logoX, $logoY + $logoSize - $radius * 2, $radius * 2, $radius * 2, 90, 90)
$path.CloseFigure()
$logoBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    (New-Object System.Drawing.Point $logoX, $logoY),
    (New-Object System.Drawing.Point ($logoX + $logoSize), ($logoY + $logoSize)),
    [System.Drawing.Color]::FromArgb(255, 79, 70, 229),
    [System.Drawing.Color]::FromArgb(255, 124, 58, 237)
)
$g.FillPath($logoBrush, $path)

# Database cylinder inside the badge
$dbW = 100
$dbH = 120
$dbX = $logoX + ($logoSize - $dbW) / 2
$dbY = $logoY + ($logoSize - $dbH) / 2 + 6
$ellipseH = 26
$white = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 255, 255, 255))
$rim   = New-Object System.Drawing.Pen        ([System.Drawing.Color]::FromArgb(110, 79, 70, 229)), 1.5
$g.FillRectangle($white, [int]$dbX, [int]($dbY + $ellipseH / 2), [int]$dbW, [int]($dbH - $ellipseH))
$g.FillEllipse($white, [int]$dbX, [int]($dbY + $dbH - $ellipseH), [int]$dbW, [int]$ellipseH)
$g.DrawArc($rim, [int]$dbX, [int]($dbY + $ellipseH * 0.95), [int]$dbW, [int]$ellipseH, 0, 180)
$g.DrawArc($rim, [int]$dbX, [int]($dbY + $dbH - $ellipseH * 1.85), [int]$dbW, [int]$ellipseH, 0, 180)
$g.FillEllipse($white, [int]$dbX, [int]$dbY, [int]$dbW, [int]$ellipseH)
$g.DrawArc($rim, [int]$dbX, [int]$dbY, [int]$dbW, [int]$ellipseH, 0, 180)

# Sparkle
function New-StarPoints($cx, $cy, $rOuter, $rInner) {
    $r2 = $rInner / [math]::Sqrt(2)
    @(
        (New-Object System.Drawing.PointF $cx, ($cy - $rOuter)),
        (New-Object System.Drawing.PointF ($cx + $r2), ($cy - $r2)),
        (New-Object System.Drawing.PointF ($cx + $rOuter), $cy),
        (New-Object System.Drawing.PointF ($cx + $r2), ($cy + $r2)),
        (New-Object System.Drawing.PointF $cx, ($cy + $rOuter)),
        (New-Object System.Drawing.PointF ($cx - $r2), ($cy + $r2)),
        (New-Object System.Drawing.PointF ($cx - $rOuter), $cy),
        (New-Object System.Drawing.PointF ($cx - $r2), ($cy - $r2))
    )
}
$g.FillPolygon($white, (New-StarPoints ($dbX + $dbW + 6) ($dbY - 8) 22 4))

# Right-side text block
$titleFont    = New-Object System.Drawing.Font 'Segoe UI', 64, ([System.Drawing.FontStyle]::Bold)
$subFont      = New-Object System.Drawing.Font 'Segoe UI', 26, ([System.Drawing.FontStyle]::Regular)
$pillFont     = New-Object System.Drawing.Font 'Segoe UI', 18, ([System.Drawing.FontStyle]::Bold)

$textX = 360
$textBrush  = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)
$mutedBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(200, 220, 220, 240))
$pillBrush  = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 165, 180, 252))

# Pill
$pillText = "STORAGE  GENIUS"
$pillSize = $g.MeasureString($pillText, $pillFont)
$pillRect = New-Object System.Drawing.RectangleF $textX, 130, ($pillSize.Width + 36), 44
$pillBg   = New-Object System.Drawing.Drawing2D.GraphicsPath
$pillBg.AddArc($pillRect.X, $pillRect.Y, 44, 44, 90, 180)
$pillBg.AddArc($pillRect.X + $pillRect.Width - 44, $pillRect.Y, 44, 44, 270, 180)
$pillBg.CloseFigure()
$pillBgBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(40, 165, 180, 252))
$g.FillPath($pillBgBrush, $pillBg)
$g.DrawString($pillText, $pillFont, $pillBrush, ($textX + 18), 138)

# Headline
$g.DrawString("Reclaim gigabytes", $titleFont, $textBrush, ($textX - 4), 195)
$g.DrawString("in seconds.",        $titleFont, $textBrush, ($textX - 4), 275)

# Subtitle
$g.DrawString("Smart Windows storage manager.",       $subFont, $mutedBrush, $textX, 380)
$g.DrawString("Native, ~1.8 MB, no telemetry.",       $subFont, $mutedBrush, $textX, 418)

# URL pill bottom-left
$urlFont = New-Object System.Drawing.Font 'Consolas', 22, ([System.Drawing.FontStyle]::Regular)
$g.DrawString("storagegenius.app", $urlFont, $mutedBrush, $textX, 510)

$out = "C:\Users\ratna\Work\Storage Genius\StorageGenius-Tauri\landing\public\og-image.png"
$bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose()
$bmp.Dispose()
Write-Output "OG image saved: $out"

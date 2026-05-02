Add-Type -AssemblyName System.Drawing

$W = 1024
$bmp = New-Object System.Drawing.Bitmap $W, $W
$g   = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode      = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.InterpolationMode  = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
$g.PixelOffsetMode    = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

# ─── Rounded-square background ──────────────────────────────
$radius = 220
$path = New-Object System.Drawing.Drawing2D.GraphicsPath
$path.AddArc(0, 0, $radius * 2, $radius * 2, 180, 90)
$path.AddArc($W - $radius * 2, 0, $radius * 2, $radius * 2, 270, 90)
$path.AddArc($W - $radius * 2, $W - $radius * 2, $radius * 2, $radius * 2, 0, 90)
$path.AddArc(0, $W - $radius * 2, $radius * 2, $radius * 2, 90, 90)
$path.CloseFigure()

$bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    (New-Object System.Drawing.Point 0, 0),
    (New-Object System.Drawing.Point $W, $W),
    [System.Drawing.Color]::FromArgb(255, 79, 70, 229),
    [System.Drawing.Color]::FromArgb(255, 124, 58, 237)
)
$g.FillPath($bgBrush, $path)

# Soft top highlight
$hi = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    (New-Object System.Drawing.Point 0, 0),
    (New-Object System.Drawing.Point 0, $W),
    [System.Drawing.Color]::FromArgb(70, 255, 255, 255),
    [System.Drawing.Color]::FromArgb(0, 255, 255, 255)
)
$g.FillPath($hi, $path)

# ─── Database cylinder (white) ──────────────────────────────
$dbW = 460
$dbH = 540
$dbX = ($W - $dbW) / 2
$dbY = ($W - $dbH) / 2 + 30
$ellipseH = 120

$white     = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 255, 255, 255))
$rim       = New-Object System.Drawing.Pen        ([System.Drawing.Color]::FromArgb(120, 79, 70, 229)), 5
$rim.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
$rim.EndCap   = [System.Drawing.Drawing2D.LineCap]::Round

# Body rectangle (between top cap centre and bottom cap centre)
$g.FillRectangle($white, [int]$dbX, [int]($dbY + $ellipseH / 2), [int]$dbW, [int]($dbH - $ellipseH))

# Bottom rim ellipse
$g.FillEllipse($white, [int]$dbX, [int]($dbY + $dbH - $ellipseH), [int]$dbW, [int]$ellipseH)

# Middle band separators (two soft arcs that imply stacked disks)
$bandY1 = $dbY + $ellipseH * 1.2
$bandY2 = $dbY + $dbH - $ellipseH * 2.0
$g.DrawArc($rim, [int]$dbX, [int]$bandY1, [int]$dbW, [int]$ellipseH, 0, 180)
$g.DrawArc($rim, [int]$dbX, [int]$bandY2, [int]$dbW, [int]$ellipseH, 0, 180)

# Top cap with subtle gradient (sells the 3D feel)
$capBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    (New-Object System.Drawing.PointF 0, $dbY),
    (New-Object System.Drawing.PointF 0, ($dbY + $ellipseH)),
    [System.Drawing.Color]::FromArgb(255, 255, 255, 255),
    [System.Drawing.Color]::FromArgb(255, 224, 218, 255)
)
$g.FillEllipse($capBrush, [int]$dbX, [int]$dbY, [int]$dbW, [int]$ellipseH)
$g.DrawArc($rim, [int]$dbX, [int]$dbY, [int]$dbW, [int]$ellipseH, 0, 180)

# ─── Sparkle / 4-point star (the "genius" mark) ──────────────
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

$starBig   = New-StarPoints ($dbX + $dbW - 20) ($dbY - 30) 110 18
$starSmall = New-StarPoints ($dbX - 30)        ($dbY + 90) 50  8

$g.FillPolygon($white, $starBig)
$g.FillPolygon($white, $starSmall)

# ─── Save outputs ───────────────────────────────────────────
$out = "C:\Users\ratna\Work\Storage Genius\StorageGenius-Tauri\storage-genius-tauri\src-tauri\icons\source.png"
$bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose()
$bmp.Dispose()
Write-Output "Logo PNG saved: $out"

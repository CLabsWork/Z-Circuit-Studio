Add-Type -AssemblyName System.Drawing

$bitmap = [System.Drawing.Bitmap]::new(256, 256)
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$graphics.Clear([System.Drawing.Color]::FromArgb(15, 23, 36))

$blue = [System.Drawing.Color]::FromArgb(77, 163, 255)
$pen = [System.Drawing.Pen]::new($blue, 16)
$pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
$pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
$pen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round

$points = [System.Drawing.Point[]]@(
    [System.Drawing.Point]::new(65, 72)
    [System.Drawing.Point]::new(191, 72)
    [System.Drawing.Point]::new(65, 184)
    [System.Drawing.Point]::new(191, 184)
)

$graphics.DrawLines($pen, $points)

$brush = [System.Drawing.SolidBrush]::new($blue)
$graphics.FillEllipse($brush, 48, 62, 20, 20)
$graphics.FillEllipse($brush, 188, 174, 20, 20)

$iconPath = Join-Path $PSScriptRoot "icon.ico"
$pngPath = Join-Path $PSScriptRoot "icon.png"

$bitmap.Save($pngPath, [System.Drawing.Imaging.ImageFormat]::Png)

$png = [System.IO.File]::ReadAllBytes($pngPath)
$stream = [System.IO.File]::Create($iconPath)
$writer = [System.IO.BinaryWriter]::new($stream)

$writer.Write([UInt16]0)
$writer.Write([UInt16]1)
$writer.Write([UInt16]1)
$writer.Write([byte]0)
$writer.Write([byte]0)
$writer.Write([byte]0)
$writer.Write([byte]0)
$writer.Write([UInt16]1)
$writer.Write([UInt16]32)
$writer.Write([UInt32]$png.Length)
$writer.Write([UInt32]22)
$writer.Write($png)

$writer.Close()
$graphics.Dispose()
$pen.Dispose()
$brush.Dispose()
$bitmap.Dispose()

Write-Host "Icon erfolgreich erstellt."
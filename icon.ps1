Add-Type -AssemblyName System.Drawing
$s=[IO.File]::Create((Join-Path $PWD icon.ico))
$w=[IO.BinaryWriter]::new($s)
$sizes=16,20,24,32,40,48,64,96,128,256
$w.Write([uint16]0);$w.Write([uint16]1);$w.Write([uint16]$sizes.Count)
$offset=6+16*$sizes.Count
$images=@()
foreach($n in $sizes){
 $b=[Drawing.Bitmap]::new($n,$n)
 $g=[Drawing.Graphics]::FromImage($b)
 $g.Clear([Drawing.Color]::FromArgb(12,12,12))
 $brush=[Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(255,221,0))
 $g.ScaleTransform($n/16,$n/16)
 $g.FillRectangle($brush,2,3,12,2)
 $g.FillRectangle($brush,6,5,2,8)
 $g.FillRectangle($brush,9,11,2,2)
 $g.FillRectangle($brush,12,8,2,5)
 $m=[IO.MemoryStream]::new();$b.Save($m,[Drawing.Imaging.ImageFormat]::Png)
 $images+=,$m.ToArray()
 $w.Write([byte]($n%256));$w.Write([byte]($n%256));$w.Write([uint16]0);$w.Write([uint16]1);$w.Write([uint16]32);$w.Write([int]$m.Length);$w.Write([int]$offset);$offset+=$m.Length
 $g.Dispose();$b.Dispose();$m.Dispose()
}
foreach($i in $images){$w.Write([byte[]]$i)}
$w.Dispose()

# janela de mentira no lugar do jogo: mostra minimapas desenhados, um por segundo
param([string]$pasta)
Add-Type -AssemblyName System.Windows.Forms,System.Drawing
Add-Type -TypeDefinition 'using System;using System.Runtime.InteropServices;public class K{[DllImport("user32.dll")]public static extern bool SetProcessDPIAware();[DllImport("user32.dll")]public static extern bool SetForegroundWindow(IntPtr h);[DllImport("user32.dll")]public static extern void keybd_event(byte k,byte s,uint f,UIntPtr e);}'
[void][K]::SetProcessDPIAware()
$f = New-Object System.Windows.Forms.Form; $f.FormBorderStyle = 'None'; $f.StartPosition = 'Manual'; $f.TopMost = $true; $f.Text = 'jogo de teste'
$b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds; $f.Bounds = $b; $f.BackColor = [System.Drawing.Color]::FromArgb(150,130,110)
$p = New-Object System.Windows.Forms.PictureBox; $p.Size = New-Object System.Drawing.Size 412,412; $p.Location = New-Object System.Drawing.Point ($b.Width-432),($b.Height-436); $f.Controls.Add($p)
$im = @(Get-ChildItem $pasta -Filter *.png | Sort-Object Name | ForEach-Object { [System.Drawing.Image]::FromFile($_.FullName) }); $script:i = 0; $p.Image = $im[0]; $p.Size = $im[0].Size
$t = New-Object System.Windows.Forms.Timer; $t.Interval = 1000; $t.add_Tick({ $script:i++; $p.Image = $im[[Math]::Min($script:i, $im.Count-1)]; if ($script:i -gt 120) { $f.Close() } }); $t.Start()
$f.add_Shown({ [K]::keybd_event(0x12,0,0,[UIntPtr]::Zero); [void][K]::SetForegroundWindow($f.Handle); [K]::keybd_event(0x12,0,2,[UIntPtr]::Zero); $f.Activate() })
[void]$f.ShowDialog()

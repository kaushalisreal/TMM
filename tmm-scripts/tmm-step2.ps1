$ErrorActionPreference = "Stop"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$ProgressPreference = "SilentlyContinue"

$out  = "C:\Users\realn\AppData\Roaming\Claude\local-agent-mode-sessions\ed6a2f9e-6855-4106-bb2e-6e79e5456f6c\20230541-3c9d-4aa6-943b-0f86f4211f61\local_01598d52-cbc6-4b84-a00e-cb84f8efccb6\outputs"
$repo = Join-Path $out "tmm-site"
$tok  = $env:TMM_GIT_TOKEN
if (-not $tok) { throw "TMM_GIT_TOKEN environment variable set karo (git access token)." }

Write-Host ""
Write-Host "=== TILCHATTA MUKTI MORCHA :: STEP 2 (publish site) ===" -ForegroundColor Yellow

$git = "git"
$haveGit = $true
try { Get-Command git -ErrorAction Stop | Out-Null } catch { $haveGit = $false }
if (-not $haveGit) { $git = Join-Path $out "tmm-scripts\mingit\cmd\git.exe" }

if (-not (Test-Path $repo)) { throw "tmm-site folder nahi mila. Pehle step 1 chalao." }

# refresh any late assets listed by Claude
$mf = Join-Path $repo "assets-manifest.json"
if (Test-Path $mf) {
    Write-Host "Late assets download ho rahi hain..."
    $man = Get-Content $mf -Raw | ConvertFrom-Json
    foreach ($e in $man.PSObject.Properties) {
        $p = Join-Path $repo $e.Name.Replace("/", "\")
        New-Item -ItemType Directory -Force -Path (Split-Path $p) | Out-Null
        Invoke-WebRequest $e.Value -OutFile $p -UseBasicParsing
        Write-Host ("  ok  " + $e.Name)
    }
}

# favicon set from the party seal
Add-Type -AssemblyName System.Drawing
$sealCut = Join-Path $repo "app\public\assets\seal-cut.png"
if (-not (Test-Path $sealCut)) { $sealCut = Join-Path $repo "app\public\assets\seal.png" }
$srcImg = [System.Drawing.Image]::FromFile($sealCut)
function Save-Icon([int]$size, [string]$name, [bool]$opaque, [double]$scale) {
    $bmp = New-Object System.Drawing.Bitmap($size, $size)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    if ($opaque) { $g.Clear([System.Drawing.Color]::FromArgb(255, 28, 23, 18)) }
    $inner = [int]($size * $scale); $off = [int](($size - $inner) / 2)
    $g.DrawImage($srcImg, $off, $off, $inner, $inner)
    $g.Dispose()
    $p = Join-Path $repo ("app\public\" + $name)
    $bmp.Save($p, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    Write-Host ("  icon " + $name)
}
Save-Icon 512 "icon-512.png" $false 1.0
Save-Icon 512 "icon-512-maskable.png" $true 0.78
Save-Icon 192 "icon-192.png" $false 1.0
Save-Icon 180 "apple-touch-icon.png" $true 0.86
Save-Icon 32  "favicon-32.png" $false 1.0
Save-Icon 16  "favicon-16.png" $false 1.0
$srcImg.Dispose()

Set-Location $repo
& $git config user.email "hq@tilchatta-morcha.party"
& $git config user.name  "TMM Antenna Cell"
& $git add -A
& $git commit -m "TMM: full party site build"
if ($LASTEXITCODE -ne 0) { Write-Host "(kuch naya commit karne ko nahi tha)" }
& $git -c http.extraHeader="Authorization: token $tok" push origin main
if ($LASTEXITCODE -ne 0) { throw "Push failed - internet check karke dubara chalao." }

Write-Host ""
Write-Host "=== STEP 2 COMPLETE - code publish ho gaya ===" -ForegroundColor Green
Write-Host "Ab Claude ko bolo: step 2 done. Wo site live kar dega."

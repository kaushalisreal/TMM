$ErrorActionPreference = "Stop"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$ProgressPreference = "SilentlyContinue"

$out  = "C:\Users\realn\AppData\Roaming\Claude\local-agent-mode-sessions\ed6a2f9e-6855-4106-bb2e-6e79e5456f6c\20230541-3c9d-4aa6-943b-0f86f4211f61\local_01598d52-cbc6-4b84-a00e-cb84f8efccb6\outputs"
$repo = Join-Path $out "tmm-site"
$tok  = $env:TMM_GIT_TOKEN
if (-not $tok) { throw "TMM_GIT_TOKEN environment variable set karo (git access token)." }
$url  = "https://apps-repos.higgsfield.ai/hfu-user33pwoit3Kj8LMgqiSE9jIH0Pjwf/tilchatta-morcha-588b4b95-8429-4417-94b8-b101a6c6c834.git"

Write-Host ""
Write-Host "=== TILCHATTA MUKTI MORCHA :: STEP 1 (fetch site code + images) ===" -ForegroundColor Yellow
Write-Host ""

$git = "git"
$haveGit = $true
try { Get-Command git -ErrorAction Stop | Out-Null } catch { $haveGit = $false }
if (-not $haveGit) {
    $mg = Join-Path $out "tmm-scripts\mingit"
    if (-not (Test-Path "$mg\cmd\git.exe")) {
        Write-Host "Git nahi mila. Portable Git download ho raha hai (~45 MB, one time)..."
        $zip = Join-Path $env:TEMP "mingit.zip"
        Invoke-WebRequest "https://github.com/git-for-windows/git/releases/download/v2.47.1.windows.1/MinGit-2.47.1-64-bit.zip" -OutFile $zip -UseBasicParsing
        Expand-Archive $zip $mg -Force
    }
    $git = "$mg\cmd\git.exe"
}

foreach ($junk in @("tmm","tmm-site")) { $j = Join-Path $out $junk; if (Test-Path $j) { Remove-Item $j -Recurse -Force } }
Write-Host "Site ka code aa raha hai..."
& $git -c core.autocrlf=false -c http.extraHeader="Authorization: token $tok" clone $url $repo
if ($LASTEXITCODE -ne 0) { throw "Clone failed - internet check karke dubara chalao." }

$downloads = [ordered]@{
  "refs\board-01-hero.png"                 = "https://d8j0ntlcm91z4.cloudfront.net/user_33pwoit3Kj8LMgqiSE9jIH0Pjwf/hf_20260710_180423_c2cc0b37-d3ff-4538-a9b9-ba88caea3763.png"
  "refs\board-02-manifesto.png"            = "https://d8j0ntlcm91z4.cloudfront.net/user_33pwoit3Kj8LMgqiSE9jIH0Pjwf/hf_20260710_180425_f553b87b-9a3a-445c-9a1f-988dea7efbf0.png"
  "refs\board-03-leadership.png"           = "https://d8j0ntlcm91z4.cloudfront.net/user_33pwoit3Kj8LMgqiSE9jIH0Pjwf/hf_20260710_180428_5556fedc-e48d-41ca-b5fa-82a85fe2c852.png"
  "refs\board-04-join.png"                 = "https://d8j0ntlcm91z4.cloudfront.net/user_33pwoit3Kj8LMgqiSE9jIH0Pjwf/hf_20260710_180431_e47cd1a4-5e97-492a-8c6a-14a6e56af570.png"
  "refs\board-05-wall.png"                 = "https://d8j0ntlcm91z4.cloudfront.net/user_33pwoit3Kj8LMgqiSE9jIH0Pjwf/hf_20260710_180434_1c75fc82-42bf-4ee9-8d93-7c8b1426d809.png"
  "app\public\assets\hero-kitchen.png"     = "https://d8j0ntlcm91z4.cloudfront.net/user_33pwoit3Kj8LMgqiSE9jIH0Pjwf/hf_20260710_180436_9eeaf37c-1d98-4ddc-96d7-820f046ef3fb.png"
  "app\public\assets\rally.png"            = "https://d8j0ntlcm91z4.cloudfront.net/user_33pwoit3Kj8LMgqiSE9jIH0Pjwf/hf_20260710_180010_d2181318-98a0-4e1c-a469-49c6448727e7.png"
  "app\public\assets\leader-bhaiya.png"    = "https://d8j0ntlcm91z4.cloudfront.net/user_33pwoit3Kj8LMgqiSE9jIH0Pjwf/hf_20260710_180007_58f4b4ff-dd64-4db8-9b7e-fbd711d3e9ad.png"
  "app\public\assets\leader-tai.png"       = "https://d8j0ntlcm91z4.cloudfront.net/user_33pwoit3Kj8LMgqiSE9jIH0Pjwf/hf_20260710_180438_91ba8093-4307-415e-b56c-452e7c78c3c5.png"
  "app\public\assets\leader-prasad.png"    = "https://d8j0ntlcm91z4.cloudfront.net/user_33pwoit3Kj8LMgqiSE9jIH0Pjwf/hf_20260710_180441_ebea40a5-74be-4b57-a2c9-f504484bc595.png"
  "app\public\assets\paper-plate.png"      = "https://d8j0ntlcm91z4.cloudfront.net/user_33pwoit3Kj8LMgqiSE9jIH0Pjwf/hf_20260710_180443_1bdf7721-1553-447c-aa90-7ad3a4fc3278.png"
  "app\public\assets\seal.png"             = "https://d8j0ntlcm91z4.cloudfront.net/user_33pwoit3Kj8LMgqiSE9jIH0Pjwf/hf_20260710_180003_02454ff7-565e-4970-939d-5c83f478138c.png"
}
Write-Host "Brand images download ho rahi hain..."
foreach ($k in $downloads.Keys) {
    $p = Join-Path $repo $k
    New-Item -ItemType Directory -Force -Path (Split-Path $p) | Out-Null
    Invoke-WebRequest $downloads[$k] -OutFile $p -UseBasicParsing
    Write-Host ("  ok  " + $k)
}

"fetched $(Get-Date -Format s)" | Set-Content (Join-Path $repo ".fetch-ok.txt")
Write-Host ""
Write-Host "=== STEP 1 COMPLETE ===" -ForegroundColor Green
Write-Host "Ab Claude ko wapas jaake bolo: step 1 done. Baaki coding wo karega."

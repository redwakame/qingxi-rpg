# PowerShell 5.1+ / GitHub CLI. Dry run by default. No checkout, force, overwrite or delete.
[CmdletBinding()]
param(
    [string]$Downloads = (Join-Path $env:USERPROFILE 'Downloads'),
    [switch]$Publish
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$repo = 'redwakame/qingxi-rpg'
$tag = 'tjd-opening-v3.2'
$target = 'f5328a157e8ebb65c79d6ea52c586dbc2a2aab62'
$full = 'TJD-V32-Full.zip'
$hashes = [ordered]@{
    'TJD-V32-Full.zip' = '881bf286b4858f1dd5175bdf7a5b77e7d80d74a3255e46ccfdc5b37fa358e36b'
    'Gaga-01_Bank.zip' = 'f4de8858318c445e264b72068f2c1c08b5b42b8960b034cfd0bc321e7dd78c0b'
    'Gaga-02_Fall.zip' = '37d5cf2fba5cc623e9c60f8b5e95caaf287aa82ed88e8a1ce661762fed5149a6'
    'Gaga-03_Jail.zip' = '4381c3dfe805a9889f91018a2e2b40739e31aea364eadb713bd3ae786dbf7fa7'
    'Gaga-04_Board.zip' = '1547df823e9938c808f3e32b9c7b8afe853f5b960a81d58862b63d781c53f888'
    'Gaga-05_White.zip' = 'f50340704a99e9a3e0fc35e0aee052bda7e6d65badcea5a162a74c5eb778a740'
}
$files = [ordered]@{}
foreach ($name in $hashes.Keys) {
    $path = Join-Path $Downloads $name
    if (!(Test-Path -LiteralPath $path -PathType Leaf)) {
        Write-Host "Missing: $name"
        continue
    }
    $item = Get-Item -LiteralPath $path
    if (($item.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0) { throw "Linked file: $name" }
    $actual = (Get-FileHash -LiteralPath $item.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($actual -ne $hashes[$name]) { throw "Checksum mismatch: $name" }
    $files[$name] = $item
    Write-Host "SHA256 OK: $name ($($item.Length) bytes)"
}
if (!$files.Contains($full)) { throw "Missing original $full. Do not substitute unrelated files." }
if (!$Publish) { Write-Host 'Check only. Nothing uploaded.'; return }
$null = Get-Command gh -CommandType Application -ErrorAction Stop
function Invoke-GitHubCli {
    param([string[]]$Arguments)
    $result = & gh @Arguments
    if ($LASTEXITCODE -ne 0) { throw "GitHub CLI failed ($LASTEXITCODE). Stopped without retry." }
    return $result
}
$env:GH_PROMPT_DISABLED = '1'
$env:GH_HOST = 'github.com'
$null = Invoke-GitHubCli -Arguments @('auth','status','--hostname','github.com')
$info = (Invoke-GitHubCli -Arguments @('api',"repos/$repo")) | ConvertFrom-Json
if ($info.full_name -ne $repo -or $info.private -or !$info.permissions.push) { throw 'Wrong repository, not public or no push permission.' }
$existing = @(Invoke-GitHubCli -Arguments @('api',"repos/$repo/releases?per_page=100",'--jq','.[].tag_name') | Where-Object { $_ -eq $tag })
if ($existing.Count -eq 0) {
    $tagPaths = @(Invoke-GitHubCli -Arguments @('api',"repos/$repo/git/matching-refs/tags/$tag",'--jq','.[].ref'))
    if ($tagPaths -contains "refs/tags/$tag") { throw 'Tag already exists without a matching release. Check manually.' }
    $notes = "Tian Ji Du - 75 s opening. Download TJD-V32-Full.zip once. Read 00_ReadMe/Index.html, START.txt and Locks.csv. Use 01-05 for nine silent source clips. Do not use the GitHub Source code archives. Optional new R1 art and planning: https://github.com/$repo/tree/$target/art/tianjidu/opening-v32 . Full ZIP SHA256: $($hashes[$full])"
    $null = Invoke-GitHubCli -Arguments @('release','create',$tag,'--repo',$repo,'--target',$target,'--title','Tian Ji Du | V3.2 opening animation kit','--notes',$notes,'--draft')
}
$release = (Invoke-GitHubCli -Arguments @('release','view',$tag,'--repo',$repo,'--json','assets,isDraft,targetCommitish')) | ConvertFrom-Json
if ($release.targetCommitish -ne $target) { throw 'Release target differs. No overwrite allowed.' }
foreach ($name in $files.Keys) {
    $prior = @($release.assets | Where-Object { $_.name -eq $name })
    if ($prior.Count) {
        if ($prior[0].size -ne $files[$name].Length) { throw "Existing asset size mismatch: $name" }
        if (($prior[0].PSObject.Properties.Name -contains 'digest') -and $prior[0].digest -and $prior[0].digest -ne "sha256:$($hashes[$name])") { throw "Existing digest mismatch: $name" }
        Write-Host "Already present: $name"
        continue
    }
    Write-Host "Uploading $name"
    $null = Invoke-GitHubCli -Arguments @('release','upload',$tag,$files[$name].FullName,'--repo',$repo)
}
$release = (Invoke-GitHubCli -Arguments @('release','view',$tag,'--repo',$repo,'--json','assets,isDraft,targetCommitish')) | ConvertFrom-Json
if ($release.targetCommitish -ne $target) { throw 'Target changed.' }
foreach ($asset in $release.assets) {
    if (!$hashes.Contains($asset.name)) { throw 'Unexpected asset. Check draft before publishing.' }
}
foreach ($name in $files.Keys) {
    $match = @($release.assets | Where-Object { $_.name -eq $name })
    if ($match.Count -ne 1 -or $match[0].size -ne $files[$name].Length) { throw "Unverified upload: $name" }
}
$rawRelease = (Invoke-GitHubCli -Arguments @('api',"repos/$repo/releases?per_page=100")) | ConvertFrom-Json
$verified = @($rawRelease | Where-Object { $_.tag_name -eq $tag })
if ($verified.Count -ne 1) { throw 'Release not found or ambiguous.' }
foreach ($asset in $verified[0].assets) {
    if (!$hashes.Contains($asset.name) -or $asset.state -ne 'uploaded') { throw 'Unknown or incomplete asset.' }
    if (!($asset.PSObject.Properties.Name -contains 'digest') -or $asset.digest -ne "sha256:$($hashes[$asset.name])") { throw "Cannot verify GitHub SHA256 for $($asset.name). Check manually." }
}
if ($release.isDraft) {
    $null = Invoke-GitHubCli -Arguments @('release','edit',$tag,'--repo',$repo,'--draft=false','--latest=false')
}
$public = Invoke-RestMethod -Uri "https://api.github.com/repos/$repo/releases/tags/$tag" -Headers @{ 'User-Agent'='TJD-Public-Check' } -TimeoutSec 30
if ($public.draft -or $public.tag_name -ne $tag) { throw 'Public verification failed.' }
Write-Host $public.html_url
foreach ($name in $files.Keys) {
    $matchesPublic = @($public.assets | Where-Object { $_.name -eq $name })
    if ($matchesPublic.Count -ne 1 -or $matchesPublic[0].size -ne $files[$name].Length -or $matchesPublic[0].state -ne 'uploaded') { throw "Public asset not verified: $name" }
    if (($matchesPublic[0].PSObject.Properties.Name -contains 'digest') -and $matchesPublic[0].digest -and $matchesPublic[0].digest -ne "sha256:$($hashes[$name])") { throw "Public digest mismatch: $name" }
    Write-Host $matchesPublic[0].browser_download_url
}

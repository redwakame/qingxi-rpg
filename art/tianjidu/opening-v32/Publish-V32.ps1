# Windows PowerShell 5.1+ or PowerShell 7. Requires existing Git push access for -Publish. No gh or project checkout.
# Default: verify the five source packages locally. -Build: create a local work kit.
# -Publish: build and publish to a new, isolated branch using Git for Windows.
# -VerifyCommit <sha>: check an existing public codeload archive without pushing.
[CmdletBinding(DefaultParameterSetName='Check')]
param(
    [string]$Downloads = (Join-Path $env:USERPROFILE 'Downloads'),
    [Parameter(ParameterSetName='Build')][switch]$Build,
    [Parameter(ParameterSetName='Publish')][switch]$Publish,
    [Parameter(ParameterSetName='Verify',Mandatory=$true)][ValidatePattern('^[a-f0-9]{40}$')][string]$VerifyCommit
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.IO.Compression
$repo = 'redwakame/qingxi-rpg'
$branch = 'tjd-opening-v32-gaga'
$remote = "https://github.com/$repo.git"
$expected = [ordered]@{
    'Gaga-01_Bank.zip' = 'f4de8858318c445e264b72068f2c1c08b5b42b8960b034cfd0bc321e7dd78c0b'
    'Gaga-02_Fall.zip' = '37d5cf2fba5cc623e9c60f8b5e95caaf287aa82ed88e8a1ce661762fed5149a6'
    'Gaga-03_Jail.zip' = '4381c3dfe805a9889f91018a2e2b40739e31aea364eadb713bd3ae786dbf7fa7'
    'Gaga-04_Board.zip' = '1547df823e9938c808f3e32b9c7b8afe853f5b960a81d58862b63d781c53f888'
    'Gaga-05_White.zip' = 'f50340704a99e9a3e0fc35e0aee052bda7e6d65badcea5a162a74c5eb778a740'
}
$dirs = @('01_Bank','02_Fall','03_Jail','04_Board','05_White')
$manifest = @{}
function Get-StreamHash([System.IO.Stream]$Stream) {
    $alg = [Security.Cryptography.SHA256]::Create()
    try { return ([BitConverter]::ToString($alg.ComputeHash($Stream))).Replace('-','').ToLowerInvariant() }
    finally { $alg.Dispose(); $Stream.Dispose() }
}
function Test-Archive([string]$File, [string]$Prefix) {
    $check = [IO.Compression.ZipFile]::OpenRead($File)
    $seen = @{}
    try {
        foreach ($entry in $check.Entries) {
            if (!$entry.Name) { continue }
            if (!$entry.FullName.StartsWith($Prefix,[StringComparison]::Ordinal)) { throw 'Archive root mismatch.' }
            $part = $entry.FullName.Substring($Prefix.Length).Replace([char]92,[char]47)
            if ($seen.ContainsKey($part) -or !$manifest.ContainsKey($part)) { throw "Unexpected file in archive: $part" }
            if ((Get-StreamHash -Stream ($entry.Open())) -ne $manifest[$part]) { throw "Archive verification failed: $part" }
            $seen[$part] = $true
        }
        if ($seen.Count -ne $manifest.Count) { throw 'Missing files in archive.' }
    } finally { $check.Dispose() }
    Write-Host "Archive verified: $($seen.Count) entries."
}
$Downloads = (Resolve-Path -LiteralPath $Downloads).ProviderPath
$work = $null
if ($Build -or $Publish -or $VerifyCommit) {
    $work = Join-Path $Downloads ('V32-' + [Guid]::NewGuid().ToString('N').Substring(0,12))
    $null = [IO.Directory]::CreateDirectory($work)
    $kit = Join-Path $work 'Kit'
    $null = [IO.Directory]::CreateDirectory($kit)
}
$i = 0
foreach ($name in $expected.Keys) {
    $source = Join-Path $Downloads $name
    $item = Get-Item -LiteralPath $source
    if ($item.PSIsContainer -or ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)) { throw "Invalid source: $name" }
    $stream = [IO.File]::OpenRead($source)
    try {
        $alg = [Security.Cryptography.SHA256]::Create()
        try { $sha = [BitConverter]::ToString($alg.ComputeHash($stream)).Replace('-','').ToLowerInvariant() }
        finally { $alg.Dispose() }
        if ($sha -ne $expected[$name]) { throw "SHA256 failed: $name" }
        Write-Host "SHA256 OK $name"
        $stream.Position = 0
        $archive = [IO.Compression.ZipArchive]::new($stream,[IO.Compression.ZipArchiveMode]::Read,$true)
        try {
            foreach ($entry in $archive.Entries) {
                if (!$entry.Name) { continue }
                $part = $entry.FullName
                if ($part -cne 'START.txt' -and !$part.StartsWith(($dirs[$i] + '/'),[StringComparison]::Ordinal)) { throw "Unexpected folder: $part" }
                if ($part -match '(^|/)\.{1,2}(/|$)|[:\\]|//|(^|/)\.git' -or [IO.Path]::IsPathRooted($part)) { throw "Unsafe path: $part" }
                $h = Get-StreamHash -Stream ($entry.Open())
                if ($manifest.ContainsKey($part)) {
                    if ($part -cne 'START.txt' -or $manifest[$part] -ne $h) { throw "Duplicate mismatch: $part" }
                    continue
                }
                $manifest[$part] = $h
                if ($work) {
                    $dest = Join-Path $kit $part
                    $null = [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($dest))
                    [IO.Compression.ZipFileExtensions]::ExtractToFile($entry,$dest,$false)
                }
            }
        } finally { $archive.Dispose() }
    } finally { $stream.Dispose() }
    $i++
}
if (!$manifest.ContainsKey('START.txt') -or $manifest.Count -ne 58) { throw "Unexpected inventory: $($manifest.Count) files" }
foreach ($d in $dirs) {
    if (!$manifest.ContainsKey("$d/PROMPT.txt") -or !(@($manifest.Keys) -like "$d/Keys/*")) { throw "Missing instructions or keys: $d" }
}
Write-Host 'All five packages verified. Original Full ZIP is not required.'
if (!$work) { Write-Host 'Check only. Nothing uploaded.'; return }
$guide = @'
# Tian Ji Du | V3.2 animation work kit

Download this branch as one ZIP. Read START.txt, then each PROMPT.txt. Keys set the timed frames. Reference is for review only.
Five original groups, nine silent clips, 45 seconds before editing. Keep the source frame rate. Start with group 01.
Only generate when production has been authorized. Do not change the game.
[Timing table](https://github.com/redwakame/qingxi-rpg/blob/38345c33d670628d8d179564f31203c1e985f258/art/tianjidu/opening-v32/Locks.csv)
[Storyboard](https://github.com/redwakame/qingxi-rpg/blob/38345c33d670628d8d179564f31203c1e985f258/art/tianjidu/opening-v32/STORYBOARD.md)
This kit excludes original film masters, music, the animatic and alternate R1 artwork.
'@
[IO.File]::WriteAllText((Join-Path $kit 'README.md'),($guide -replace "\r\n","`n"),[Text.UTF8Encoding]::new($false))
$manifest['README.md'] = (Get-FileHash -LiteralPath (Join-Path $kit 'README.md') -Algorithm SHA256).Hash.ToLowerInvariant()
if (!$VerifyCommit) {
    $bundle = Join-Path $work 'TJD-V32-Gaga.zip'
    $outZip = [IO.Compression.ZipFile]::Open($bundle,[IO.Compression.ZipArchiveMode]::Create)
    try {
        foreach ($part in ($manifest.Keys | Sort-Object)) {
            $null = [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($outZip,(Join-Path $kit $part),$part,[IO.Compression.CompressionLevel]::NoCompression)
        }
    } finally { $outZip.Dispose() }
    Test-Archive $bundle ''
    Write-Host "Verified local work kit: $bundle"
    Write-Host (Get-FileHash -LiteralPath $bundle -Algorithm SHA256).Hash
}
if ($Build) { return }
if ($Publish) {
    $null = Get-Command git -CommandType Application -ErrorAction Stop
    function Invoke-PackageGit {
        param([Parameter(Mandatory=$true)][string[]]$GitArgs)
        $result = & git -C $kit -c core.quotepath=false -c core.autocrlf=false -c core.hooksPath=disabled-hooks -c credential.interactive=false @GitArgs
        if ($LASTEXITCODE -ne 0) { throw "Git failed ($LASTEXITCODE). No automatic retry." }
        return $result
    }
    if ($env:GIT_DIR -or $env:GIT_WORK_TREE -or $env:GIT_INDEX_FILE) { throw 'Use an ordinary shell with no Git directory overrides.' }
    $previousPrompt = $env:GIT_TERMINAL_PROMPT
    $previousGcm = $env:GCM_INTERACTIVE
    try {
        $env:GIT_TERMINAL_PROMPT = '0'
        $env:GCM_INTERACTIVE = 'never'
        $null = Invoke-PackageGit -GitArgs @('init','--quiet','--template=')
        $url = Invoke-PackageGit -GitArgs @('ls-remote','--get-url',$remote)
        if ($url -cne $remote) { throw 'Unexpected Git URL rewrite.' }
        $existing = @(Invoke-PackageGit -GitArgs @('ls-remote','--heads',$remote,"refs/heads/$branch"))
        if ($existing.Count) { throw 'Branch already exists. Verify that commit with -VerifyCommit instead of pushing.' }
        $null = Invoke-PackageGit -GitArgs (@('add','-f','--') + @($manifest.Keys))
        $staged = @(Invoke-PackageGit -GitArgs @('ls-files','--cached'))
        if ($staged.Count -ne $manifest.Count) { throw 'Staged inventory mismatch.' }
        foreach ($path in $staged) { if (!$manifest.ContainsKey($path)) { throw "Unexpected path: $path" } }
        $null = Invoke-PackageGit -GitArgs @('-c','user.name=TJD V32 Kit','-c','user.email=kit@tjd.invalid','commit','--no-gpg-sign','--quiet','-m','TJD V3.2 | Five verified animation groups for nine source clips')
        $commitHash = Invoke-PackageGit -GitArgs @('rev-parse','HEAD')
        $checkFile = Join-Path $work 'staged.zip'
        $null = Invoke-PackageGit -GitArgs @('archive','--format=zip',"--output=$checkFile",'HEAD')
        Test-Archive $checkFile ''
        Write-Host "New kit commit: $commitHash"
        $null = Invoke-PackageGit -GitArgs @('push','--no-follow-tags','--recurse-submodules=no',$remote,"HEAD:refs/heads/$branch")
    } finally {
        $env:GIT_TERMINAL_PROMPT = $previousPrompt
        $env:GCM_INTERACTIVE = $previousGcm
    }
} else { $commitHash = $VerifyCommit.ToLowerInvariant() }
$direct = "https://codeload.github.com/$repo/zip/$commitHash"
$received = Join-Path $work 'public-check.zip'
Write-Host "Checking public download for $commitHash"
$ProgressPreference = 'SilentlyContinue'
Invoke-WebRequest -UseBasicParsing -Uri $direct -OutFile $received -TimeoutSec 180
Test-Archive $received "qingxi-rpg-$commitHash/"
Write-Host "Verified public ZIP: $direct"
Write-Host "View: https://github.com/$repo/tree/$commitHash"

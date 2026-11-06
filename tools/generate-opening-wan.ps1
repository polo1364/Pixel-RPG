param(
    [ValidateSet('DryRun','Submit','Status','Download')][string]$Action='DryRun',
    [string]$Shot,
    [string]$PlanPath
)
$ErrorActionPreference='Stop'
$root=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
function ProjectPath([string]$relative) {
    $absolute=if ([IO.Path]::IsPathRooted($relative)) { [IO.Path]::GetFullPath($relative) } else { [IO.Path]::GetFullPath((Join-Path $root $relative)) }
    if (-not $absolute.StartsWith($root+[IO.Path]::DirectorySeparatorChar,[StringComparison]::OrdinalIgnoreCase)) { throw 'Path escapes Pixel-RPG.' }
    return $absolute
}
function Hash([string]$file) { return (Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash.ToLowerInvariant() }
function SaveReceipt($value,[string]$file) {
    $partial="$file.tmp"
    [IO.File]::WriteAllText($partial,($value | ConvertTo-Json -Depth 12),[Text.UTF8Encoding]::new($false))
    Move-Item -LiteralPath $partial -Destination $file -Force
}
if (-not $PlanPath) { $PlanPath=if (Test-Path -LiteralPath (Join-Path $root 'art-source/opening-wan-story/v4/production-plan.json')) { 'art-source/opening-wan-story/v4/production-plan.json' } elseif (Test-Path -LiteralPath (Join-Path $root 'art-source/opening-wan-story/v3/production-plan.json')) { 'art-source/opening-wan-story/v3/production-plan.json' } elseif (Test-Path -LiteralPath (Join-Path $root 'art-source/opening-wan-story/v2/production-plan.json')) { 'art-source/opening-wan-story/v2/production-plan.json' } else { 'art-source/opening-wan-story/production-plan.json' } }
$PlanPath=ProjectPath $PlanPath
$plan=Get-Content -LiteralPath $PlanPath -Raw | ConvertFrom-Json
$planHash=Hash $PlanPath
if ($plan.model -ne 'wan3.0-video' -or $plan.resolution -ne '720P' -or $plan.audio -ne $false -or $plan.promptExtend -ne $false -or $plan.budgetUsd -notin @(12,12.6,13.6,15.5) -or $plan.reservedPriceUsdPerSecond -ne .1) { throw 'Plan differs from the authorized model/settings/budget.' }
$priorReserved=[decimal]0
if ($plan.budgetUsd -in @(12.6,13.6,15.5)) {
    $expectedPrior=if ($plan.budgetUsd -eq 12.6) { 1 } elseif ($plan.budgetUsd -eq 13.6) { 3 } else { 15 }
    $expectedVersion=if ($plan.budgetUsd -eq 12.6) { 2 } elseif ($plan.budgetUsd -eq 13.6) { 3 } else { 4 }
    if ($plan.version -ne $expectedVersion -or @($plan.priorReservations).Count -ne $expectedPrior -or @($plan.priorReservations.taskId | Select-Object -Unique).Count -ne $expectedPrior) { throw 'Revision requires distinct original reservations.' }
    $knownCharges=@{'b3eaf612-02f8-444d-833f-00dfe7f044e1'=[decimal]0.6;'b588e11d-efa0-4353-80f3-7faf8c86cf91'=[decimal]0.6;'383525bf-a64e-4c01-a068-0f8525a71f92'=[decimal]1}
    if ($plan.version -eq 4) {
        $v3Path=ProjectPath 'art-source/opening-wan-story/v3/production-plan.json';$v3Hash=Hash $v3Path
        if ($v3Hash -ne '3f78e40c9c47e21bd29ba700df995bcb3978b92939b134f08d0e336b1ac7e60b') { throw 'Sealed prior v3 plan changed.' }
        $v3=Get-Content -LiteralPath $v3Path -Raw|ConvertFrom-Json
        foreach ($oldShot in $v3.shots | Where-Object { -not $_.reuse }) {
            $oldReceipt=Get-Content -LiteralPath (ProjectPath ($v3.taskDirectory+'/'+$oldShot.id+'.json')) -Raw|ConvertFrom-Json
            if ($oldReceipt.status -ne 'SUCCEEDED' -or $oldReceipt.planSha256 -ne $v3Hash -or $oldReceipt.duration -ne $oldShot.duration -or -not $oldReceipt.taskId -or $knownCharges.ContainsKey($oldReceipt.taskId)) { throw 'Invalid prior v3 task.' }
            $knownCharges[$oldReceipt.taskId]=[decimal]$oldShot.duration * [decimal]0.1
        }
    }
    foreach ($prior in $plan.priorReservations) {
        $file=ProjectPath $prior.receiptFile
        if ((Hash $file) -ne $prior.sha256 -or -not $knownCharges.ContainsKey($prior.taskId) -or [decimal]$prior.reservedUsd -ne $knownCharges[$prior.taskId]) { throw 'Prior reservation changed.' }
        $priorReceipt=Get-Content -LiteralPath $file -Raw | ConvertFrom-Json
        if ($priorReceipt.taskId -ne $prior.taskId -or $priorReceipt.reservedUsd -ne $prior.reservedUsd) { throw 'Invalid prior expenditure.' }
        $priorReserved += [decimal]$prior.reservedUsd
    }
    if ($plan.version -eq 4 -and $priorReserved -ne [decimal]13.6) { throw 'Expected all US$13.60 prior expenditure.' }
}
if ($plan.baseUrl -notmatch '^https://ws-[a-z0-9]+\.ap-southeast-1\.maas\.aliyuncs\.com/api/v1$') { throw 'Only the verified Singapore Workspace endpoint is allowed.' }
if ($plan.shots.Count -ne 13 -or ($plan.shots.duration | Measure-Object -Sum).Sum -ne 120) { throw 'Expected 13 shots / 120 seconds.' }
if (@($plan.shots.id | Select-Object -Unique).Count -ne 13) { throw 'Duplicate shot IDs.' }
if ($plan.version -eq 4) {
    $newShots=@($plan.shots | Where-Object { -not $_.reuse })
    if ($newShots.Count -ne 2 -or (($newShots.id | Sort-Object) -join ',') -ne 'berserker,shadow' -or ($newShots.duration | Measure-Object -Sum).Sum -ne 19) { throw 'v4 authorizes only berserker/shadow 19-second retries; all other clips must be reused.' }
}
foreach ($s in $plan.shots) {
    if ($s.id -notmatch '^[a-z]+$' -or $s.duration -lt 2 -or $s.duration -gt 30 -or $s.duration -ne [int]$s.duration -or -not $s.prompt -or $s.prompt.Length -gt 20000) { throw 'Invalid shot definition.' }
    if ($Action -in @('DryRun','Submit')) {
        $frame=ProjectPath $s.frame
        if ((Hash $frame) -ne $s.frameSha256) { throw "First frame changed: $($s.id)" }
        if ((Get-Item -LiteralPath $frame).Length -gt 20MB) { throw 'First frame exceeds the API image limit.' }
        if ($s.lastFrame) {
            $lastFrame=ProjectPath $s.lastFrame
            if ((Hash $lastFrame) -ne $s.lastFrameSha256 -or (Get-Item -LiteralPath $lastFrame).Length -gt 20MB) { throw 'Last frame changed or exceeds image limit.' }
        }
    }
}
$selected=@($plan.shots | Where-Object { -not $Shot -or $_.id -eq $Shot })
if (-not $selected.Count) { throw 'Unknown shot.' }
if ($Action -eq 'DryRun') {
    [pscustomobject]@{status='PREPARED_NOT_SUBMITTED';shots=$selected.Count;totalSeconds=120;ceilingUsd=$plan.budgetUsd;priorReservedUsd=$priorReserved;model=$plan.model;resolution=$plan.resolution;audio=$false} | ConvertTo-Json -Compress
    return
}
if ($Action -eq 'Submit') {
    if ($PlanPath -eq (ProjectPath 'art-source/opening-wan-story/production-plan.json') -and (Test-Path -LiteralPath (ProjectPath 'art-source/opening-wan-story/v2/production-plan.json'))) { throw 'Original plan is superseded; submit only through v2, which counts prior expenditure.' }
    if ($PlanPath -eq (ProjectPath 'art-source/opening-wan-story/v2/production-plan.json') -and (Test-Path -LiteralPath (ProjectPath 'art-source/opening-wan-story/v3/production-plan.json'))) { throw 'v2 is superseded; submit only through v3, which counts all prior expenditure.' }
    if ($PlanPath -eq (ProjectPath 'art-source/opening-wan-story/v3/production-plan.json') -and (Test-Path -LiteralPath (ProjectPath 'art-source/opening-wan-story/v4/production-plan.json'))) { throw 'v3 is superseded; submit only through v4, which counts all prior expenditure.' }
    foreach ($property in $plan.sourceHashes.PSObject.Properties) {
        # Other work can edit menu content. Only its opening imports affect this job.
        if ($property.Name -eq 'index.html') {
            $menu=Get-Content -LiteralPath (ProjectPath 'index.html') -Raw
            if ($menu -notmatch 'js/pixel-opening\.js\?v=pixel-hd-20261004b' -or $menu -notmatch 'css/pixel-opening\.css') { throw 'Opening imports changed; inspect current entry before submitting.' }
            continue
        }
        if ((Hash (ProjectPath $property.Name)) -ne $property.Value) { throw "Prepared source changed: $($property.Name)" }
    }
    # Always submit one explicitly named shot; the caller inspects each result.
    if (-not $Shot) { throw 'Submit requires -Shot; automatic batch creation is disabled.' }
}
try { $credential=Import-Clixml -LiteralPath (Join-Path $env:LOCALAPPDATA 'Wan-API/api-key.xml') } catch { throw 'Wan credential unavailable. Run the existing Wan-API/setup-key.ps1 locally.' }
if ($credential -isnot [pscredential] -or $credential.Password.Length -eq 0) { throw 'Wan credential is not readable.' }
$wanHeaders=@{Authorization='Bearer '+$credential.GetNetworkCredential().Password}
$taskFolder=ProjectPath $plan.taskDirectory
$outputFolder=ProjectPath $plan.outputDirectory
New-Item -ItemType Directory -Path $taskFolder -Force | Out-Null
New-Item -ItemType Directory -Path (Join-Path $outputFolder 'clips') -Force | Out-Null
$lock=[IO.File]::Open((Join-Path $taskFolder 'submission.lock'),[IO.FileMode]::OpenOrCreate,[IO.FileAccess]::ReadWrite,[IO.FileShare]::None)
try {
    foreach ($s in $selected) {
        $receiptPath=Join-Path $taskFolder ($s.id+'.json')
        $receipt=$null
        if (Test-Path -LiteralPath $receiptPath) {
            $receipt=Get-Content -LiteralPath $receiptPath -Raw | ConvertFrom-Json
            if ($receipt.planSha256 -ne $planHash -or $receipt.shotId -ne $s.id -or $receipt.duration -ne $s.duration -or $receipt.baseUrl -ne $plan.baseUrl -or $receipt.frameSha256 -ne $s.frameSha256) { throw 'Receipt does not match the immutable production plan.' }
        }
        if ($Action -eq 'Submit') {
            if ($receipt) {
                if (-not $receipt.taskId) { throw 'Previous submission outcome is unknown. Inspect the Workspace task history; do not resubmit.' }
                Write-Output "RESUME $($s.id) $($receipt.taskId) $($receipt.status); no POST sent."
                continue
            }
            if ($s.reuse) {
                $originFile=ProjectPath $s.reuse.receiptFile;$originClip=ProjectPath $s.reuse.clip
                if ((Hash $originFile) -ne $s.reuse.receiptSha256 -or (Hash $originClip) -ne $s.reuse.clipSha256) { throw 'Reused source changed.' }
                $origin=Get-Content -LiteralPath $originFile -Raw|ConvertFrom-Json
                if ($origin.status -ne 'SUCCEEDED' -or $origin.downloadSha256 -ne $s.reuse.clipSha256 -or $origin.duration -ne $s.duration) { throw 'Invalid reused clip provenance.' }
                $target=Join-Path $outputFolder ('clips/'+$s.id+'.mp4');Copy-Item -LiteralPath $originClip -Destination $target
                $receipt=[ordered]@{shotId=$s.id;planSha256=$planHash;baseUrl=$plan.baseUrl;model=$plan.model;duration=$s.duration;frameSha256=$s.frameSha256;prompt=$s.prompt;reservedUsd=0;taskId=$origin.taskId;status='SUCCEEDED';billableSeconds=0;downloadSha256=$s.reuse.clipSha256;outputPath=$target;reusedFrom=$s.reuse}
                SaveReceipt $receipt $receiptPath;Write-Output "REUSED $($s.id) from accepted source; no POST, no new charge.";continue
            }
            $reserved=$priorReserved
            foreach ($file in Get-ChildItem -LiteralPath $taskFolder -Filter '*.json' -File) {
                $previous=Get-Content -LiteralPath $file.FullName -Raw | ConvertFrom-Json
                if ($previous.planSha256 -ne $planHash -or $null -eq $previous.reservedUsd) { throw 'Foreign or invalid budget receipt.' }
                $reserved += [decimal]$previous.reservedUsd
            }
            $charge=[decimal]$s.duration * [decimal]$plan.reservedPriceUsdPerSecond
            if ($reserved+$charge -gt [decimal]$plan.budgetUsd) { throw 'Authorized total ceiling would be exceeded.' }
            $receipt=[ordered]@{shotId=$s.id;planSha256=$planHash;baseUrl=$plan.baseUrl;model=$plan.model;duration=$s.duration;frameSha256=$s.frameSha256;prompt=$s.prompt;reservedUsd=$charge;taskId=$null;status='SUBMITTING';createdUtc=[DateTime]::UtcNow.ToString('o');billableSeconds=$null;downloadSha256=$null;outputPath=$null}
            # Persist the reservation BEFORE POST; unknown outcomes must never auto-retry.
            SaveReceipt $receipt $receiptPath
            $image=[Convert]::ToBase64String([IO.File]::ReadAllBytes((ProjectPath $s.frame)))
            $media=@(@{type='first_frame';url=('data:image/png;base64,'+$image)})
            if ($s.lastFrame) { $media+=@{type='last_frame';url=('data:image/png;base64,'+[Convert]::ToBase64String([IO.File]::ReadAllBytes((ProjectPath $s.lastFrame))))} }
            $body=@{model=$plan.model;input=@{prompt=$s.prompt;media=$media};parameters=@{resolution='720P';ratio='adaptive';duration=[int]$s.duration;audio=$false;prompt_extend=$false;watermark=$false}} | ConvertTo-Json -Depth 7 -Compress
            try {
                $created=Invoke-RestMethod -Method Post -Uri ($plan.baseUrl+'/services/aigc/video-generation/video-synthesis') -Headers @{Authorization=$wanHeaders.Authorization;'X-DashScope-Async'='enable'} -ContentType 'application/json; charset=utf-8' -Body ([Text.Encoding]::UTF8.GetBytes($body)) -TimeoutSec 60
                if (-not $created.output.task_id) { throw 'No task ID returned.' }
                $receipt.taskId=$created.output.task_id;$receipt.status='PENDING';SaveReceipt $receipt $receiptPath
                Write-Output "SUBMITTED $($s.id) $($receipt.taskId); reserved US`$$charge."
            } catch { throw 'Submission outcome is unknown; reservation retained. Check platform task history before any new POST.' }
            continue
        }
        if (-not $receipt -or -not $receipt.taskId) { Write-Output "NOT_SUBMITTED $($s.id)";continue }
        if ($receipt.reusedFrom) { if ((Hash $receipt.outputPath) -ne $receipt.downloadSha256) { throw 'Reused output changed.' };Write-Output "REUSED $($s.id) verified; no query or new charge.";continue }
        try { $result=Invoke-RestMethod -Method Get -Uri ($plan.baseUrl+'/tasks/'+$receipt.taskId) -Headers $wanHeaders -TimeoutSec 30 } catch { throw "Task query failed for $($s.id); receipt retained, no new task created." }
        $status=$result.output.task_status
        if ($status -notin @('PENDING','RUNNING','SUCCEEDED','FAILED','CANCELED','UNKNOWN')) { throw 'Unknown API response; receipt retained.' }
        $receipt.status=$status
        if ($result.usage) { $receipt.billableSeconds=$result.usage.duration }
        SaveReceipt $receipt $receiptPath
        Write-Output "$status $($s.id) $($receipt.taskId)"
        if ($status -in @('FAILED','CANCELED','UNKNOWN')) { throw "Task $($s.id) stopped: $status; no automatic paid retry." }
        if ($Action -ne 'Download' -or $status -ne 'SUCCEEDED') { continue }
        $target=Join-Path $outputFolder ('clips/'+$s.id+'.mp4')
        if ((Test-Path -LiteralPath $target) -and $receipt.downloadSha256 -and (Hash $target) -eq $receipt.downloadSha256) { Write-Output "DOWNLOADED $($s.id) already verified.";continue }
        if (-not $result.output.video_url -or $result.output.video_url -notmatch '^https://') { throw 'Successful task has no valid HTTPS video URL.' }
        $partial="$target.part"
        try { Invoke-WebRequest -UseBasicParsing -Uri $result.output.video_url -OutFile $partial -TimeoutSec 60 | Out-Null } catch { throw 'Download failed; resume the same task, do not resubmit.' }
        $probeText=(& ffprobe -v error -show_streams -show_format -of json $partial | Out-String)
        if ($LASTEXITCODE -ne 0) { throw 'Downloaded media cannot be decoded; original task retained.' }
        $probe=$probeText | ConvertFrom-Json;$v=@($probe.streams | Where-Object codec_type -eq 'video')[0]
        if (-not $v -or $v.width -ne 1280 -or $v.height -ne 720 -or $v.codec_name -ne 'h264' -or $v.avg_frame_rate -ne '30/1' -or [Math]::Abs([double]$probe.format.duration-$s.duration) -gt .15) { throw 'Downloaded media does not match 720p/30fps/H264/shot duration.' }
        Move-Item -LiteralPath $partial -Destination $target -Force
        $receipt.downloadSha256=Hash $target;$receipt.outputPath=$target;SaveReceipt $receipt $receiptPath
        Write-Output "DOWNLOADED $($s.id) verified 720p30."
    }
} finally { $lock.Dispose();$wanHeaders.Clear();$credential=$null }

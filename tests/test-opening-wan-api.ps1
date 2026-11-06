$ErrorActionPreference='Stop'
$root=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$fixture=Join-Path $root ('tmp/wan-api-test-'+[Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $fixture -Force | Out-Null
$frame=Join-Path $fixture 'frame.png';[IO.File]::WriteAllBytes($frame,[byte[]](1,2,3))
$frameHash=(Get-FileHash -LiteralPath $frame).Hash.ToLowerInvariant()
$planPath=Join-Path $fixture 'plan.json'
$shots=@();$at=0
for($i=0;$i -lt 13;$i++) { $duration=if($i -eq 12){12}else{9};$shots+=@{id=('shot'+[char](97+$i));start=$at;duration=$duration;prompt='Pixel scene';frame=$frame;frameSha256=$frameHash};$at+=$duration }
$plan=@{model='wan3.0-video';resolution='720P';audio=$false;promptExtend=$false;budgetUsd=12;reservedPriceUsdPerSecond=.1;baseUrl='https://ws-test.ap-southeast-1.maas.aliyuncs.com/api/v1';taskDirectory=(Join-Path $fixture 'tasks');outputDirectory=(Join-Path $fixture 'output');sourceHashes=@{};shots=$shots}
$plan | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath $planPath -Encoding utf8
$global:wanTestPosts=0;$global:wanTestGets=0;$global:wanTestFailPost=$false;$global:wanTestFailQuery=$false;$global:wanTestLastRequest=$null
function Import-Clixml { param($LiteralPath) return [pscredential]::new('api',(ConvertTo-SecureString 'fake-unit-test-secret' -AsPlainText -Force)) }
function Invoke-RestMethod {
 param($Method,$Uri,$Headers,$ContentType,$Body,$TimeoutSec)
 if($Method -eq 'Post') { $global:wanTestPosts++;$global:wanTestLastRequest=[Text.Encoding]::UTF8.GetString($Body)|ConvertFrom-Json;if($global:wanTestFailPost){throw 'Simulated connection loss after POST'};return @{output=@{task_id=('test-task-'+$global:wanTestPosts)}} }
 $global:wanTestGets++;if($global:wanTestFailQuery){throw 'Simulated GET failure'};return @{output=@{task_status='RUNNING'}}
}
$tool=Join-Path $root 'tools/generate-opening-wan.ps1'
$checks=0
function Check($condition,$label) { if(-not $condition){throw "FAIL $label"};$script:checks++;Write-Output "PASS $label" }
& $tool -PlanPath $planPath -Action DryRun | Out-Null
Check ($global:wanTestPosts -eq 0) 'DryRun never POSTs'
& $tool -PlanPath $planPath -Action Submit -Shot shota | Out-Null
Check ($global:wanTestPosts -eq 1) 'first submission POSTs once'
Check ($global:wanTestLastRequest.input.media[0].type -eq 'first_frame' -and $global:wanTestLastRequest.parameters.audio -eq $false -and $global:wanTestLastRequest.parameters.prompt_extend -eq $false -and $global:wanTestLastRequest.parameters.resolution -eq '720P') 'first-frame request uses authorized settings'
& $tool -PlanPath $planPath -Action Submit -Shot shota | Out-Null
Check ($global:wanTestPosts -eq 1) 'resubmission with task ID never POSTs'
& $tool -PlanPath $planPath -Action Status -Shot shota | Out-Null
Check ($global:wanTestGets -eq 1 -and $global:wanTestPosts -eq 1) 'status GETs original task'
$global:wanTestFailQuery=$true;$caught=$false
try { & $tool -PlanPath $planPath -Action Status -Shot shota | Out-Null } catch { $caught=$true }
Check ($caught -and $global:wanTestPosts -eq 1) 'query failure does not create a replacement task'
$global:wanTestFailQuery=$false;$global:wanTestFailPost=$true;$caught=$false
try { & $tool -PlanPath $planPath -Action Submit -Shot shotb | Out-Null } catch { $caught=$true }
Check ($caught -and $global:wanTestPosts -eq 2) 'ambiguous POST preserves reservation'
$global:wanTestFailPost=$false;$caught=$false
try { & $tool -PlanPath $planPath -Action Submit -Shot shotb | Out-Null } catch { $caught=$true }
Check ($caught -and $global:wanTestPosts -eq 2) 'ambiguous POST is never retried'
$caught=$false;try { & $tool -PlanPath $planPath -Action Submit | Out-Null } catch { $caught=$true }
Check ($caught -and $global:wanTestPosts -eq 2) 'batch creation is disabled'
# Exhaust the ceiling with existing receipts; one more reservation must fail before POST.
$receipt=Get-Content -LiteralPath (Join-Path $fixture 'tasks/shota.json') -Raw|ConvertFrom-Json
$receipt.shotId='budget';$receipt.reservedUsd=12
$receipt|ConvertTo-Json -Depth 6|Set-Content -LiteralPath (Join-Path $fixture 'tasks/budget.json') -Encoding utf8
$caught=$false;try { & $tool -PlanPath $planPath -Action Submit -Shot shotc | Out-Null } catch { $caught=$true }
Check ($caught -and $global:wanTestPosts -eq 2) 'US$12 ceiling stops POST'
[IO.File]::WriteAllBytes($frame,[byte[]](9,9,9));$caught=$false
try { & $tool -PlanPath $planPath -Action Submit -Shot shotc | Out-Null } catch { $caught=$true }
Check ($caught -and $global:wanTestPosts -eq 2) 'changed first-frame bytes stop POST'
[IO.File]::WriteAllBytes($frame,[byte[]](1,2,3))
$priorFile=Join-Path $fixture 'prior-tree.json'
$prior=@{taskId='b3eaf612-02f8-444d-833f-00dfe7f044e1';reservedUsd=.6}
$prior|ConvertTo-Json|Set-Content -LiteralPath $priorFile -Encoding utf8
$plan.version=2;$plan.budgetUsd=12.6;$plan.taskDirectory=Join-Path $fixture 'v2-tasks';$plan.outputDirectory=Join-Path $fixture 'v2-output'
$plan.priorReservations=@(@{receiptFile=$priorFile;sha256=(Get-FileHash -LiteralPath $priorFile).Hash.ToLowerInvariant();reservedUsd=.6;taskId=$prior.taskId})
$plan.shots[0].lastFrame=$frame;$plan.shots[0].lastFrameSha256=$frameHash
$plan|ConvertTo-Json -Depth 7|Set-Content -LiteralPath $planPath -Encoding utf8
& $tool -PlanPath $planPath -Action Submit -Shot shota | Out-Null
Check ($global:wanTestPosts -eq 3 -and $global:wanTestLastRequest.input.media.Count -eq 2 -and $global:wanTestLastRequest.input.media[1].type -eq 'last_frame') 'approved revision sends first and last frames'
$v2Receipt=Get-Content -LiteralPath (Join-Path $fixture 'v2-tasks/shota.json') -Raw|ConvertFrom-Json
$v2Receipt.shotId='budget';$v2Receipt.reservedUsd=11.1
$v2Receipt|ConvertTo-Json -Depth 6|Set-Content -LiteralPath (Join-Path $fixture 'v2-tasks/budget.json') -Encoding utf8
$caught=$false;try { & $tool -PlanPath $planPath -Action Submit -Shot shotb | Out-Null } catch { $caught=$true }
Check ($caught -and $global:wanTestPosts -eq 3) 'revision counts prior 60 cents in total ceiling'
$prior.reservedUsd=0;$prior|ConvertTo-Json|Set-Content -LiteralPath $priorFile -Encoding utf8
$caught=$false;try { & $tool -PlanPath $planPath -Action Submit -Shot shotb | Out-Null } catch { $caught=$true }
Check ($caught -and $global:wanTestPosts -eq 3) 'altered original expenditure stops POST'
$prior.reservedUsd=.6;$prior|ConvertTo-Json|Set-Content -LiteralPath $priorFile -Encoding utf8
$acceptedFile=Join-Path $fixture 'accepted-tree.json';$rejectedFile=Join-Path $fixture 'rejected-dao.json';$acceptedClip=Join-Path $fixture 'accepted.mp4'
[IO.File]::WriteAllBytes($acceptedClip,[byte[]](4,5,6));$acceptedHash=(Get-FileHash -LiteralPath $acceptedClip).Hash.ToLowerInvariant()
@{taskId='b588e11d-efa0-4353-80f3-7faf8c86cf91';reservedUsd=.6;status='SUCCEEDED';downloadSha256=$acceptedHash;duration=9}|ConvertTo-Json|Set-Content -LiteralPath $acceptedFile -Encoding utf8
@{taskId='383525bf-a64e-4c01-a068-0f8525a71f92';reservedUsd=1}|ConvertTo-Json|Set-Content -LiteralPath $rejectedFile -Encoding utf8
$plan.version=3;$plan.budgetUsd=13.6;$plan.taskDirectory=Join-Path $fixture 'v3-tasks';$plan.outputDirectory=Join-Path $fixture 'v3-output'
$plan.priorReservations=@($priorFile,$acceptedFile,$rejectedFile)|ForEach-Object { $r=Get-Content -LiteralPath $_ -Raw|ConvertFrom-Json;@{receiptFile=$_;sha256=(Get-FileHash -LiteralPath $_).Hash.ToLowerInvariant();reservedUsd=$r.reservedUsd;taskId=$r.taskId} }
$plan.shots[0].reuse=@{receiptFile=$acceptedFile;receiptSha256=(Get-FileHash -LiteralPath $acceptedFile).Hash.ToLowerInvariant();clip=$acceptedClip;clipSha256=$acceptedHash}
$plan|ConvertTo-Json -Depth 8|Set-Content -LiteralPath $planPath -Encoding utf8
& $tool -PlanPath $planPath -Action Submit -Shot shota|Out-Null
$reuseReceipt=Get-Content -LiteralPath (Join-Path $fixture 'v3-tasks/shota.json') -Raw|ConvertFrom-Json
Check ($global:wanTestPosts -eq 3 -and $reuseReceipt.reservedUsd -eq 0 -and $reuseReceipt.taskId -eq 'b588e11d-efa0-4353-80f3-7faf8c86cf91') 'v3 reuses accepted clip without POST or double charge'
& $tool -PlanPath $planPath -Action Status -Shot shota|Out-Null
Check ($global:wanTestGets -eq 2 -and $global:wanTestPosts -eq 3) 'reuse status validates local bytes without API'
$reuseReceipt.shotId='budget';$reuseReceipt.reservedUsd=10.6;$reuseReceipt|ConvertTo-Json -Depth 8|Set-Content -LiteralPath (Join-Path $fixture 'v3-tasks/budget.json') -Encoding utf8
$caught=$false;try { & $tool -PlanPath $planPath -Action Submit -Shot shotb|Out-Null } catch { $caught=$true }
Check ($caught -and $global:wanTestPosts -eq 3) 'v3 counts all US$2.20 prior reservations in ceiling'
[IO.File]::WriteAllBytes($reuseReceipt.outputPath,[byte[]](8));$caught=$false
try { & $tool -PlanPath $planPath -Action Status -Shot shota|Out-Null } catch { $caught=$true }
Check ($caught -and $global:wanTestPosts -eq 3) 'modified reused output stops validation'
if(Test-Path -LiteralPath (Join-Path $root 'art-source/opening-wan-story/v4/production-plan.json')) {
 # Read sealed real provenance but redirect ALL new receipts/output to the fixture;
 # credentials and HTTP remain mocked. Never query or mutate real task receipts.
 $v4=Get-Content -LiteralPath (Join-Path $root 'art-source/opening-wan-story/v4/production-plan.json') -Raw|ConvertFrom-Json
 $v4.taskDirectory=Join-Path $fixture 'v4-tasks';$v4.outputDirectory=Join-Path $fixture 'v4-output'
 # Baseline drift is covered before activation by the data checks. This mock tests
 # API safety even after the three authorized live entry files have changed.
 $v4.sourceHashes=[pscustomobject]@{}
 $v4|ConvertTo-Json -Depth 20|Set-Content -LiteralPath $planPath -Encoding utf8
 & $tool -PlanPath $planPath -Action Submit -Shot tree|Out-Null
 Check ($global:wanTestPosts -eq 3) 'v4 accepted tree reuse does not POST'
 & $tool -PlanPath $planPath -Action Submit -Shot berserker|Out-Null
 Check ($global:wanTestPosts -eq 4 -and $global:wanTestLastRequest.parameters.duration -eq 9 -and $global:wanTestLastRequest.input.media.Count -eq 2) 'v4 authorized nine-second retry sends sealed first/last frames'
 $budget=Get-Content -LiteralPath (Join-Path $fixture 'v4-tasks/berserker.json') -Raw|ConvertFrom-Json;$budget.shotId='budget';$budget.reservedUsd=1.1
 $budget|ConvertTo-Json -Depth 12|Set-Content -LiteralPath (Join-Path $fixture 'v4-tasks/budget.json') -Encoding utf8
 $caught=$false;try { & $tool -PlanPath $planPath -Action Submit -Shot shadow|Out-Null } catch { $caught=$true }
 Check ($caught -and $global:wanTestPosts -eq 4) 'v4 counts US$13.60 prior costs and stops over ceiling'
 ($v4.shots|Where-Object id -eq 'dao').reuse=$null;$v4|ConvertTo-Json -Depth 20|Set-Content -LiteralPath $planPath -Encoding utf8
 $caught=$false;try { & $tool -PlanPath $planPath -Action Submit -Shot dao|Out-Null } catch { $caught=$true }
 Check ($caught -and $global:wanTestPosts -eq 4) 'v4 cannot generate a third unapproved shot'
}
Write-Output "PASS $checks mocked API safety checks; no real API or credentials used."


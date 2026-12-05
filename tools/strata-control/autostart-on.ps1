# Register a per-user logon scheduled task that starts the Strata Control
# helper hidden. No admin rights required. Safe to run repeatedly (overwrites).
$ErrorActionPreference = 'Stop'

$taskName = 'BoDsAiPaNeL'
$wscript  = 'C:\Windows\System32\wscript.exe'
$vbs      = 'G:\qwen\panel\start-helper.vbs'
$workDir  = 'G:\qwen\panel'
if ($env:USERDOMAIN) { $userId = "$env:USERDOMAIN\$env:USERNAME" } else { $userId = $env:USERNAME }

try {
    $action    = New-ScheduledTaskAction -Execute $wscript -Argument $vbs -WorkingDirectory $workDir
    $trigger   = New-ScheduledTaskTrigger -AtLogOn -User $userId
    $principal = New-ScheduledTaskPrincipal -UserId $userId -LogonType Interactive -RunLevel Limited
    $settings  = New-ScheduledTaskSettingsSet -Hidden -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable
    Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Principal $principal -Settings $settings -Force | Out-Null
    Write-Host "Scheduled task '$taskName' created (runs at logon, hidden, limited)."
} catch {
    Write-Host "Register-ScheduledTask failed: $($_.Exception.Message)"
    Write-Host "Falling back to schtasks.exe..."
    # Paths contain no spaces, so a single /TR string is unambiguous.
    $tr = "$wscript $vbs"
    & schtasks.exe /Create /TN $taskName /SC ONLOGON /TR $tr /RL LIMITED /F | Out-Host
    if ($LASTEXITCODE -ne 0) { throw "schtasks.exe failed with exit code $LASTEXITCODE" }
    Write-Host "Scheduled task '$taskName' created via schtasks.exe."
}

Enable-ScheduledTask -TaskName $taskName | Out-Null
Write-Host "Scheduled task '$taskName' is ENABLED."

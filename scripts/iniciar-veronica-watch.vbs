Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")
scriptDir = fso.GetParentFolderName(WScript.ScriptFullName)
projectRoot = fso.GetParentFolderName(scriptDir)
watchScript = fso.BuildPath(scriptDir, "watch-veronica-sync.mjs")
cmd = "cmd /c cd /d """ & projectRoot & """ && node """ & watchScript & """"
shell.Run cmd, 0, False

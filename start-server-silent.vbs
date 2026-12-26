Set WshShell = CreateObject("WScript.Shell")
WshShell.CurrentDirectory = "d:\0 Dev\Websites\Pro web Tools\prowebtools"
WshShell.Run """C:\Program Files\nodejs\node.exe"" server.js", 0, False

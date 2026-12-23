' Startet NUR die Bruecke, ohne Fenster, beim Windows-Anmelden (23.12.2026).
' Eine Kopie liegt im Autostart-Ordner (shell:startup) als
' Bitburner-Bruecke.vbs. Entfernen: die Kopie dort loeschen.
' Gestartet wird die Neustartschleife sync\bridge-start.cmd (Obergrenze dort).
Set sh = CreateObject("WScript.Shell")
sh.CurrentDirectory = "C:\Users\erche\Desktop\claude_projecto\bitburner"
sh.Run "cmd /c sync\bridge-start.cmd", 0, False

# Turns a scratch COPY of UltraKeys into one that only takes screenshots: python -I patch.py <copy>. See CLAUDE.md.
import sys,re,pathlib
app=pathlib.Path(sys.argv[1])
def sub(f,pairs):
    p=app/f; t=p.read_text(encoding='utf-8-sig').replace('\r\n','\n')
    for a,b in pairs:
        assert t.count(a)>=1,(f,a); t=t.replace(a,b)
    p.write_text(t,encoding='utf-8-sig')
# Start-up: no hand-off to the running copy, no clipboard, hotkeys, typing, backups or update check.
main=app/'UltraKeys.ahk'; t=main.read_text(encoding='utf-8-sig').replace('\r\n','\n')
head,rest=t.split("HandOffToRunningCopy()\nOnMessage",1)
funcs=rest.split("UpdCheck(false)\n",1)[1]
head=head.replace("Persistent\n","Persistent\n#NoTrayIcon\n#Warn All, StdOut\n#Warn Unreachable, Off\n#Warn LocalSameAsGlobal, Off\n",1).replace("if !A_IsCompiled && FileExist(A_ScriptDir \"\\UltraKeys.ico\")\n    TraySetIcon","if 1\n    TraySetIcon")
main.write_text(head+"#Include shots.ahk\n"+funcs,encoding='utf-8-sig')
sub('lib/Bindings.ahk',[("ApplyBindings() {\n","ApplyBindings() {\n    return\n")])
sub('lib/Complete.ahk',[("ComKeysOn(on, accept := false) {\n","ComKeysOn(on, accept := false) {\n    return\n"),("SetTimer(ComWatch, 200)","")])
sub('lib/Complete.ahk',[('ComGui.Show("NA x" Round(Max(Min(x, r - pw), l)) " y" Round(Max(top, t)) " w" w " h" (list.Length * 24 + 22))','Ghost(ComGui, "w" w " h" (list.Length * 24 + 22))')])
sub('lib/Picker.ahk',[('PickGui.Show("x" x " y" y)\n    PickGui["Search"].Focus()','Ghost(PickGui, "AutoSize")'),('OnMessage(0x0006, PickActivate)','')])
sub('lib/MacroEdit.ahk',[('    Fill()\n    d.Show()\n    name.Focus()','    Fill()\n    Ghost(d, "AutoSize")\n    global ShotGui := d')])

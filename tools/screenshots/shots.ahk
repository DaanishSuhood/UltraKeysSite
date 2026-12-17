; Screenshot run: made-up data, nothing registered, nothing sent, never activated.
SetTimer(() => ExitApp(), -60000)
CfgDir := A_ScriptDir, CfgPath := CfgDir "\config.json", ShotGui := "", FirstRun := false
Out := A_ScriptDir "\..\out\"
Cfg := DefaultConfig()
for x in [["addr", "Office address", "14 Harbour Lane, Floor 2", 0], [";sig", "Signature", "Kind regards,{Enter}Sam Taylor", 1],
    ["omw", "", "on my way", 0], ["fyi", "", "for your information", 0],
    [";call", "Book a call", "Are you free for a quick call on {pickdate:Day=dddd d MMMM} at {input:Time=10:30}?", 1],
    [";inv", "Invoice reminder", "Hi {input:Name}, invoice {input:Number} is due on {pickdate:Due}.", 1],
    [";standup", "Stand-up notes", "Yesterday:{Enter}Today:{Enter}Blocked by:", 1]]
    Cfg["snippets"].Push(NewItem("snippets", "abbr", x[1], "name", x[2], "value", x[3], "instant", x[4], "inWord", x[4], "sendKeys", InStr(x[3], "{Enter}") ? 1 : 0))
Cfg["snippets"].Push(NewItem("snippets", "abbr", ";dl", "name", "Open Downloads", "type", "run", "value", "%USERPROFILE%\Downloads", "instant", 1))
Cfg["settings"]["completeEnabled"] := 1, Cfg["settings"]["gesturesEnabled"] := 1
Mac := NewItem("macros", "name", "Export the weekly report", "hotkey", "^!r", "steps", [
    MacStep("run", "value", "%USERPROFILE%\Documents\Weekly report.xlsx"),
    MacStep("window", "exe", "EXCEL.EXE", "title", "Weekly report.xlsx - Excel"),
    MacStep("click", "x", 412, "y", 268),
    MacStep("text", "text", "Week of {date:d MMMM}", "vars", 1),
    MacStep("keys", "keys", "{Enter}"),
    MacStep("keys", "keys", "^s"),
    MacStep("wait", "ms", 1500),
    MacStep("keys", "keys", "{F12}"),
    MacStep("window", "exe", "EXCEL.EXE", "title", "Save As", "strict", 1),
    MacStep("text", "text", "Report {date:yyyy-MM-dd}", "vars", 1),
    MacStep("keys", "keys", "{Enter}")])
Cfg["macros"].Push(Mac)
NormalizeConfig(Cfg)
Cfg["clipPins"] := ["14 Harbour Lane, Floor 2", "https://example.com/team/handbook"]
ClipHist := ["Can we move Thursday's call to 3 pm?", {kind: "image", label: "🖼 Image  1280 × 720", size: 412000, data: ""},
    "Order 48213 - 12 boxes, blue, delivery by the 20th", {kind: "files", label: "📁 3 files: Budget.xlsx, Notes.docx, Plan.pdf", size: 1800, data: ""},
    "SELECT name, total FROM orders WHERE total > 500", "Thanks for the quick reply, that answers everything.",
    "+1 555 0142", "Meeting room 4, second floor", "https://example.com/reports/2026/q4", "The new price list starts on 1 January."]
Stats := Map("since", "20261101090000", "items", Map(), "typos", Map("teh", 41, "adn", 18, "recieve", 9, "tommorow", 6), "calc", 37, "complete", Map("count", 212, "saved", 1180))
counts := Map("btw", [64, 448], ";date", [88, 440], ";mail", [52, 780], ";reply", [31, 3410], ";sig", [73, 1387], "omw", [22, 132], ";call", [12, 600], "addr", [17, 340])
n := 0
for s in Cfg["snippets"]
    if counts.Has(s["abbr"])
        Stats["items"][s["id"]] := Map("count", counts[s["abbr"]][1], "saved", counts[s["abbr"]][2], "last", "202612" Format("{:02}", 16 - Mod(n++, 5)) "1" Mod(n, 8) "2400")
Stats["items"][Cfg["shortcuts"][1]["id"]] := Map("count", 46, "saved", 0, "last", "20261216164200")
Stats["items"][Cfg["shortcuts"][2]["id"]] := Map("count", 29, "saved", 0, "last", "20261215112000")
Stats["items"][Mac["id"]] := Map("count", 6, "saved", 0, "last", "20261214093000")

Shoot()
ExitApp()

Shoot() {
    SettingsBuild(), SettingsLoad()
    SetGui["SnipCount"].Text := ""
    Ghost(SetGui)
    for t in [["Text Expander", "snippets"], ["Statistics", "statistics"], ["Auto-correct", "autocorrect"], ["Shortcuts", "shortcuts"], ["Gestures", "gestures"]] {
        SetGui["Tabs"].Choose(t[1]), StatsFill()
        Sleep(500), Snap(SetGui, t[2])
    }
    MacEditor(1)
    Sleep(500), Snap(ShotGui, "macro")
    EditorClose(ShotGui)
    ShowClipPicker(), Sleep(500), Snap(PickGui, "clipboard"), PickGui.Hide()
    for s in Cfg["snippets"]
        if s["abbr"] = ";reply" {
            ; "fillin" is the finished form; form0 to form5 are it being filled in, for the demo (tools/demo).
            for step in [["fillin", "John", 1], ["form0", "", 0], ["form1", "J", 0], ["form2", "Jo", 0], ["form3", "Joh", 0],
                ["form4", "John", 0], ["form5", "John", 1]] {
                f := FillBuild(FillParse(s["value"]), "Reply with a form", (*) => 0), ticked := ""
                for hwnd, c in f.gui {
                    if c.Type = "Edit"
                        c.Value := step[2]
                    else if c.Type = "CheckBox"
                        c.Value := ticked := step[3]
                    else if ticked != "" && c.Type != "Button"
                        c.Enabled := ticked
                }
                Ghost(f.gui, "AutoSize"), Sleep(300), Snap(f.gui, step[1]), f.gui.Destroy()
            }
        }
    for w in ["report", "reports", "reporting"]
        ComWords[w] := Map("n", 9 - A_Index, "cap", 0, "low", 1, "text", w, "last", FormatTime(, "yyyyMMdd"))
    ComShow(ComMatches("rep"), 1, 300, 300, 20), Sleep(500), Snap(ComGui, "complete")
}

; On screen but invisible, click-through, never activated.
Ghost(g, opts := "") {
    g.Opt("+E0x08000020")
    g.Show("Hide " opts)
    WinSetTransparent(1, g)
    g.Show("NA x60 y20")
}

Snap(g, name) {
    hwnd := g.Hwnd
    DllCall("RedrawWindow", "Ptr", hwnd, "Ptr", 0, "Ptr", 0, "UInt", 0x185)
    ; Each control by itself too: Windows can leave some of a covered window unpainted.
    for ctl in g {
        DllCall("ShowWindow", "Ptr", ctl.Hwnd, "Int", ctl.Visible ? 8 : 0)
        DllCall("RedrawWindow", "Ptr", ctl.Hwnd, "Ptr", 0, "Ptr", 0, "UInt", 0x585)
    }
    Sleep(300)
    r := Buffer(16), f := Buffer(16)
    DllCall("GetWindowRect", "Ptr", hwnd, "Ptr", r)
    DllCall("dwmapi\DwmGetWindowAttribute", "Ptr", hwnd, "UInt", 9, "Ptr", f, "UInt", 16)
    w := NumGet(r, 8, "Int") - NumGet(r, 0, "Int"), h := NumGet(r, 12, "Int") - NumGet(r, 4, "Int")
    sdc := DllCall("GetDC", "Ptr", 0, "Ptr"), dc := DllCall("CreateCompatibleDC", "Ptr", sdc, "Ptr")
    bm := DllCall("CreateCompatibleBitmap", "Ptr", sdc, "Int", w, "Int", h, "Ptr"), DllCall("SelectObject", "Ptr", dc, "Ptr", bm)
    DllCall("PrintWindow", "Ptr", hwnd, "Ptr", dc, "UInt", 2)
    bi := Buffer(40, 0), NumPut("UInt", 40, "Int", w, "Int", -h, "UShort", 1, "UShort", 32, bi)
    px := Buffer(w * h * 4)
    DllCall("GetDIBits", "Ptr", dc, "Ptr", bm, "UInt", 0, "UInt", h, "Ptr", px, "Ptr", bi, "UInt", 0)
    o := FileOpen(Out name ".raw", "w"), o.RawWrite(px), o.Close()
    FileAppend(name " " w " " h " " (NumGet(f, 0, "Int") - NumGet(r, 0, "Int")) " " (NumGet(f, 4, "Int") - NumGet(r, 4, "Int")) " "
        . (NumGet(f, 8, "Int") - NumGet(f, 0, "Int")) " " (NumGet(f, 12, "Int") - NumGet(f, 4, "Int")) "`n", Out "sizes.txt")
    DllCall("DeleteDC", "Ptr", dc), DllCall("DeleteObject", "Ptr", bm), DllCall("ReleaseDC", "Ptr", 0, "Ptr", sdc)
}

; Nothing reaches the keyboard, the mouse, other programs or the user's screen.
Hotkey(*) => 0
Hotstring(*) => 0
Send(*) => 0
SendText(*) => 0
Click(*) => 0
MouseMove(*) => 0
WinActivate(*) => 0
Run(*) => 0
FileCreateShortcut(*) => 0
MsgBox(t := "", *) => (FileAppend("MSG " t "`n", Out "log.txt"), "")

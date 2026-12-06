; Extra texts and cleanup for the ZenDNS installer.
; Each define is skipped if electron-builder already set it.

!ifndef MUI_WELCOMEPAGE_TITLE
  !define MUI_WELCOMEPAGE_TITLE "Welcome to ZenDNS"
!endif
!ifndef MUI_WELCOMEPAGE_TEXT
  !define MUI_WELCOMEPAGE_TEXT "ZenDNS switches your DNS in one click, tests which server is fastest and keeps your connection safe.$\r$\n$\r$\nClick Next to continue."
!endif
!ifndef MUI_FINISHPAGE_TITLE
  !define MUI_FINISHPAGE_TITLE "ZenDNS is ready"
!endif
!ifndef MUI_FINISHPAGE_TEXT
  !define MUI_FINISHPAGE_TEXT "ZenDNS has been installed on your computer.$\r$\n$\r$\nOpen it from the Start menu or the desktop shortcut."
!endif

BrandingText "ZenDNS"

; ---------------------------------------------------------------------------
; Uninstall cleanup
;
; "Start with Windows" is a scheduled task named ZenDNS. It has to be removed
; too, otherwise Windows keeps trying to start an app that is no longer there.
; ---------------------------------------------------------------------------
!macro customUnInstall
  DetailPrint "Removing the ZenDNS start-with-Windows task..."
  ; NSIS treats $ as a variable prefix, so the PowerShell $-tokens are escaped
  nsExec::ExecToLog 'powershell -NoProfile -ExecutionPolicy Bypass -Command "Unregister-ScheduledTask -TaskName ''ZenDNS'' -Confirm:$$false -ErrorAction SilentlyContinue"'
!macroend

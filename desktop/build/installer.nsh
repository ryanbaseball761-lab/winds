; remove the shortcuts the old Trade Winds installers made, now that the game is Calm Hands
!macro customInstall
  Delete "$DESKTOP\Trade Winds.lnk"
  Delete "$SMPROGRAMS\Trade Winds.lnk"
  Delete "$SMPROGRAMS\Trade Winds\Trade Winds.lnk"
  RMDir "$SMPROGRAMS\Trade Winds"
!macroend

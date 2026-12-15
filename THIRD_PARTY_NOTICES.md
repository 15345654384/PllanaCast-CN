# Drittanbieter

Der eigene Projektcode steht unter GPL-3.0-or-later; siehe LICENSE und
LICENSE.md. Die folgenden Bestandteile behalten ihre gesonderten Bedingungen.

- **UxPlay** — https://github.com/FDH2/UxPlay, Version 1.73.7,
  Commit df67c212a433cf6dda3676dd40c097900d24e645. GPL-3.0-or-later
  für die entsprechend gekennzeichneten Teile; einzelne Bibliotheksdateien
  tragen eigene LGPL-Hinweise. Die Build-Patches enthalten abgeleitete
  Quelltextausschnitte; deren Upstream-Lizenzhinweise gelten weiter.
  Die privaten HLS-Integrationsheader nennen ihre GPL-Lizenz im Quelltext.
- **Apple mDNSResponder** — https://github.com/apple-oss-distributions/mDNSResponder,
  Commit 67390998bac34f1e203b0ad7fea72f7e2063066e.
  Überwiegend Apache-2.0; die zur Laufzeit eingebundene Clientbibliothek
  verwendet laut Upstream die Three-Clause BSD License. Quellen werden beim
  lokalen Build separat bezogen.
- **GStreamer, GLib/GIO, FFmpeg/libav und weitere Laufzeitbibliotheken** —
  separat installierte Build-Abhängigkeiten. Der Laufzeit-Builder übernimmt
  vorhandene Paket-Lizenzhinweise in die erzeugte private Laufzeit.
  Deren vollständige Quell- und Lizenzpflichten gelten bei Binärverteilung
  zusätzlich. Die Release-Pakete enthalten die gebauten Laufzeitbibliotheken
  und deren Lizenzhinweise; die Build-Skripte benennen die festgelegten
  Upstream-Quellstände und beziehen diese beim Nachbau.
- **idrive7-apps** — https://github.com/cauliflowermossgrape/idrive7-apps.
  Das externe App-Kit wird beim Build in einer privaten Kopie gepatcht.
  Die App-Releases enthalten dessen Laufzeitcode mit LICENSE.idrive7-apps;
  das proprietäre BMW-OAP-SDK bleibt ausgeschlossen.
- **MGU-Store, robertnisipeanu, IterioDev und Mitwirkende** —
  https://github.com/robertnisipeanu/mgu-store.
  Rendering-, Uplink- und Deployment-Infrastruktur. Nicht hier gebündelt;
  die jeweiligen Upstream-Lizenzen bleiben maßgeblich.
- **Ubuntu-Regular.ttf** — Ubuntu Font Licence 1.0. Schrift, Copyright-
  und Lizenzdateien liegen vollständig unter assets/fonts. Der dort
  enthaltene vorbereitete airplay.json-Glyphenatlas ist aus dieser
  freien Schrift abgeleitet und unterliegt ebenfalls deren Bedingungen.

Das App-Logo wurde für Leon Pllana IT-Solutions erstellt; Herkunft und Prompt
sind unter airplay/branding dokumentiert. BMW und Apple/AirPlay sind Marken
ihrer jeweiligen Inhaber. Es wird keine offizielle Unterstützung behauptet.

## PllanaCast CN

本地修改版基于 pllanaio/bmw-airplay v0.6.3，沿用 GPL-3.0-or-later。
中文界面、等比显示、DLNA 恢复逻辑及测试由本分支修改，未经原作者或宝马认证。
新增中文字形取自 Noto Sans CJK SC Regular，© 2014-2021 Adobe，
SIL OFL 1.1，见 assets/fonts/Noto-OFL.txt（应用内 javascript/kit/fonts/Noto-OFL.txt）。
来源 https://github.com/notofonts/noto-cjk/tree/main/Sans/OTF/SimplifiedChinese

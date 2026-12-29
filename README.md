# YDS 90 çalışma masası

**Siteyi aç: https://akadirsanli.github.io/yds90/**

YDS'ye gün gün hazırlanmak için tek kişilik çalışma uygulaması. Sayfa parolayla şifrelenip GitHub Pages'e çıkar; ilerleme yalnız açtığın tarayıcıda saklanır.

## Kurulum (bir kez)

1. **Settings > Secrets and variables > Actions > New repository secret**: ad `YDS_PAROLA`, değer seçtiğin parola (en az 8 karakter).
2. **Settings > Pages > Build and deployment > Source**: `GitHub Actions`.
3. **Actions > Yayınla > Run workflow**. Bitince adres orada görünür.

Parola tanımlı değilse yayın durur, kilitsiz sayfa çıkmaz. Parolayı değiştirmek için secret'ı güncelleyip iş akışını yeniden çalıştır; ilerlemen etkilenmez.

## Neyin nerede olduğu

| Yer | İçerik |
|---|---|
| `src/q_*.txt` | Sorular: `m1`–`m4` denemeler, `x1`–`x3` banka |
| `src/s.txt` | Günün cümleleri |
| `src/w_*.txt`, `src/g.txt`, `src/tac.txt` | Kelimeler, gramer dersleri, soru tipi notları |
| `src/program.js` | Gün gün program, Bugün, Program, Cümle, Hafıza, Ayarlar |
| `src/player.js`, `vocab.js`, `views.js`, `core.js` | Soru ekranı, kartlar, diğer sayfalar, veri |
| `site/` | Kilit ekranı, internetsiz çalışma, simgeler, yazı tipleri |
| `tools/kilitle.mjs` | Şifreleme |
| `test/sorular.cjs` | Soru dosyalarının yapı denetimi |

## Bilgisayarda derleme

```
python3 src/build.py                          # dist/yds90.html: kilitsiz tek dosya
YDS_PAROLA='...' node tools/kilitle.mjs       # dist/site: yayınlanan kilitli hâli
node test/sorular.cjs
```

`dist/` depoya eklenmez.

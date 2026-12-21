"""Ajustes do projeto Android gerado pelo Capacitor (20/12/2026):
   • tela travada deitada (sensorLandscape) e tela cheia (sem barra de status)
   • versão crescente a cada build (o Android aceita instalar por cima)
   • assinatura FIXA (android-app/esferas.keystore): todo APK novo instala por cima do anterior
   • build release sem depuração (mais leve que o debug)
Falha (exit 1) se algum ajuste não encaixar — nunca sai um APK sem a tela travada."""
import io, os, re, sys
proj, num, ks = sys.argv[1], int(sys.argv[2]), sys.argv[3]
def ler(p): return io.open(p, encoding='utf-8').read()
def gravar(p, t): io.open(p, 'w', encoding='utf-8', newline='').write(t)
man = os.path.join(proj, 'app/src/main/AndroidManifest.xml'); t = ler(man)
if 'screenOrientation' not in t:
    t, n = re.subn(r'(<activity\b)', r'\1 android:screenOrientation="sensorLandscape"', t, count=1)
    if n != 1: sys.exit('ERRO: <activity> não encontrada no manifesto')
gravar(man, t)
sty = os.path.join(proj, 'app/src/main/res/values/styles.xml'); t = ler(sty)
m = re.search(r'(<style name="AppTheme.NoActionBar"[^>]*>)', t)
if not m: sys.exit('ERRO: tema AppTheme.NoActionBar não encontrado')
if 'windowFullscreen' not in t:
    t = t.replace(m.group(1), m.group(1) + '\n        <item name="android:windowFullscreen">true</item>\n        <item name="android:windowLayoutInDisplayCutoutMode">shortEdges</item>', 1)
gravar(sty, t)
gr = os.path.join(proj, 'app/build.gradle'); t = ler(gr)
t, n1 = re.subn(r'versionCode \d+', 'versionCode %d' % (100 + num), t)
t, n2 = re.subn(r'versionName "[^"]*"', 'versionName "1.18.%d"' % num, t)
if not (n1 and n2): sys.exit('ERRO: versionCode/versionName não encontrados')
t += '''
// 20/12/2026: assinatura fixa do Jogo das Esferas — todo APK novo instala por cima do anterior
android {
    signingConfigs {
        esferas {
            storeFile file("%s")
            storePassword "esferas2026"
            keyAlias "esferas"
            keyPassword "esferas2026"
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.esferas
            minifyEnabled false
        }
    }
}
''' % ks.replace('\\', '/')
gravar(gr, t)
# 21/12/2026: ícone do NERAEL (3 esferas da tela de carregamento) e tela de abertura no lugar dos padrões do Capacitor
import shutil
res_src = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'res'); res_dst = os.path.join(proj, 'app/src/main/res')
n = 0
for raiz, _, arqs in os.walk(res_src):
    for a in arqs:
        rel = os.path.relpath(os.path.join(raiz, a), res_src); os.makedirs(os.path.dirname(os.path.join(res_dst, rel)), exist_ok=True)
        shutil.copyfile(os.path.join(raiz, a), os.path.join(res_dst, rel)); n += 1
if n < 26: sys.exit('ERRO: faltam ícones em android-app/res (achei %d)' % n)
bgc = os.path.join(res_dst, 'values/ic_launcher_background.xml')
gravar(bgc, '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#08051C</color>\n</resources>\n')
t = ler(man)
if 'android:icon="@mipmap/ic_launcher"' not in t or 'android:roundIcon="@mipmap/ic_launcher_round"' not in t: sys.exit('ERRO: manifesto sem os ícones do app')
print('ícone NERAEL aplicado (%d arquivos)' % n)
print('ajustes ok: sensorLandscape, tela cheia, versão 1.18.%d (code %d), assinatura fixa' % (num, 100 + num))

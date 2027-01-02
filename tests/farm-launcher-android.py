"""Exercise the real launcher switch with API 23–35 PackageManager stand-ins."""
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from xml.etree import ElementTree

MAIN=Path(__file__).resolve().parents[1]/'app/src/main'
JAVA=MAIN/'java/org/rootenterprise/ancestral'
A='{http://schemas.android.com/apk/res/android}'

def manifest():
    app=ElementTree.parse(MAIN/'AndroidManifest.xml').find('application')
    assert app.get(A+'icon')=='@mipmap/launcher_0'
    assert app.get(A+'roundIcon')==app.get(A+'icon')
    resources=ElementTree.parse(MAIN/'res/values/launcher_icons.xml')
    phones={e.get('name'):e.text for e in resources.findall('item[@type="mipmap"]')}
    inset=resources.find('fraction[@name="launcher_inset"]').text
    # The art must cover the entire 72-unit mask within a 108-unit layer.
    assert inset.endswith('%') and 72 < 108*(1-2*float(inset[:-1])/100) <= 80
    main=app.find(f'activity[@{A}name=".MainActivity"]')
    assert main.get(A+'enabled','true')=='true' and main.get(A+'exported')=='true'
    assert main.get(A+'launchMode')=='singleTask'
    schemes={e.get(A+'scheme') for e in main.findall('intent-filter/data')}
    assert {'sms','smsto','mms','mmsto','ancestral-home'}<=schemes
    actions={e.get(A+'name') for e in main.findall('intent-filter/action')}
    assert {'android.intent.action.VIEW','android.intent.action.SENDTO'}<=actions
    launchers=[node for node in app if any(c.get(A+'name')=='android.intent.category.LAUNCHER'
              for c in node.findall('intent-filter/category'))]
    assert len(launchers)==12
    icons=set()
    for i in range(12):
        alias=app.find(f'activity-alias[@{A}name=".Launcher{i}"]')
        assert alias in launchers and list(app).index(alias)>list(app).index(main)
        assert alias.get(A+'targetActivity')=='.MainActivity' and alias.get(A+'exported')=='true'
        assert alias.get(A+'enabled')==str(i==0).lower()
        name='ic_launcher' if i==0 else f'ic_launch_{i}'
        icon=f'launcher_{i}'
        assert alias.get(A+'icon')=='@mipmap/'+icon
        assert alias.get(A+'roundIcon')==alias.get(A+'icon')
        assert phones[icon]=='@mipmap/'+name
        for config in ['v26', 'sw1dp-v26', 'sw480dp-large-v26', 'sw600dp-v26']:
            routes=ElementTree.parse(MAIN/'res'/('values-'+config)/'launcher_routes.xml')
            value=routes.find(f'item[@name="{icon}"]').text
            assert value==(phones[icon] if config=='sw1dp-v26' else '@mipmap/adaptive_'+icon)
        tablet=ElementTree.parse(MAIN/'res/mipmap-anydpi-v26'/('adaptive_'+icon+'.xml')).getroot()
        assert tablet.tag=='adaptive-icon'
        assert tablet.find('background').get(A+'drawable')==f'@color/launcher_backdrop_{i}'
        art=tablet.find('foreground/inset')
        assert art.get(A+'drawable')==phones[icon]
        assert art.get(A+'inset')=='@fraction/launcher_inset'
        png=(MAIN/'res/mipmap-xxxhdpi'/(name+'.png')).read_bytes()
        assert png.startswith(b'\x89PNG\r\n\x1a\n') and png[16:20]==png[20:24]
        icons.add(png)
        assert [e.get(A+'name') for e in alias.findall('intent-filter/action')]==['android.intent.action.MAIN']
    assert len(icons)==12
    code=(JAVA/'MainActivity.java').read_text()
    assert '@JavascriptInterface public int gameIcon()' in code
    assert '@JavascriptInterface public boolean setGameIcon(int index)' in code
    assert 'window.FarmIcons?.refresh?.()' in code.split('void onResume()',1)[1]

STUBS={
'android.content.ComponentName':"""
public class ComponentName {
    public final int i;
    public ComponentName(String pkg, String name) {
        assert name.startsWith(pkg+".Launcher");
        i=Integer.parseInt(name.substring((pkg+".Launcher").length()));
        assert i>=0 && i<12;
    }
}""",
'android.content.Context':"""
import android.content.pm.PackageManager;
public class Context {
    private final PackageManager pm=new PackageManager();
    public String getPackageName(){return "org.rootenterprise.ancestral";}
    public PackageManager getPackageManager(){return pm;}
}""",
'android.os.Build':"""
public class Build {public static class VERSION {public static int SDK_INT;}}""",
'android.content.pm.PackageManager':"""
import android.content.ComponentName;
import java.util.List;
public class PackageManager {
    public static final int COMPONENT_ENABLED_STATE_DEFAULT=0, COMPONENT_ENABLED_STATE_ENABLED=1,
                            COMPONENT_ENABLED_STATE_DISABLED=2, DONT_KILL_APP=1;
    public static class ComponentEnabledSetting {
        final int index, value;
        public ComponentEnabledSetting(ComponentName name,int setting,int flags) {
            assert flags==DONT_KILL_APP;
            index=name.i;value=setting;
        }
    }
    public int[] states=new int[12];
    public int writes, deny=-1, ignore=-1;
    public int getComponentEnabledSetting(ComponentName c){return states[c.i];}
    public int enabled(){
        int set=0;
        for(int i=0;i<states.length;i++)if(states[i]==1 || (i==0 && states[i]==0))set|=1<<i;
        return set;
    }
    public void setComponentEnabledSetting(ComponentName c,int value,int flags){
        assert android.os.Build.VERSION.SDK_INT<33;
        assert flags==DONT_KILL_APP;
        if(c.i==deny)throw new SecurityException();
        if(c.i==ignore)return;
        writes++;
        states[c.i]=value;
        assert enabled()!=0:"legacy switch removed all launchers";
    }
    public void setComponentEnabledSettings(List<ComponentEnabledSetting> changes){
        assert android.os.Build.VERSION.SDK_INT>=33;
        assert !changes.isEmpty();
        int changed=0;
        for(ComponentEnabledSetting c:changes){
            if(c.index==deny)throw new SecurityException();
            assert (changed&(1<<c.index))==0;
            changed|=1<<c.index;
        }
        writes++;
        for(ComponentEnabledSetting c:changes)states[c.index]=c.value;
        assert Integer.bitCount(enabled())==1;
    }
}""",
'org.rootenterprise.ancestral.Probe':"""
import android.content.Context;
import android.content.pm.PackageManager;
import android.os.Build;
public class Probe {
    public static void main(String[] args){
        for(int sdk:new int[]{23,32,33,35}){
            Build.VERSION.SDK_INT=sdk;
            Context c=new Context();
            PackageManager pm=c.getPackageManager();
            assert LauncherIcons.current(c)==0;
            assert !LauncherIcons.select(c,-1) && !LauncherIcons.select(c,12);
            assert pm.writes==0;
            for(int a=0;a<12;a++)for(int b=0;b<12;b++){
                assert LauncherIcons.select(c,a);
                int start=pm.writes;
                assert LauncherIcons.select(c,b);
                assert pm.enabled()==(1<<b) && LauncherIcons.current(c)==b;
                assert pm.writes-start==(a==b?0:sdk>=33?1:2);
            }
            // A denied enable or disable must leave the previous icon available.
            for(int blocked:new int[]{2,11}){
                pm.deny=blocked;
                assert !LauncherIcons.select(c,2);
                assert pm.enabled()==(1<<11);
                pm.deny=-1;
                if(sdk<33){
                    pm.ignore=blocked;
                    assert !LauncherIcons.select(c,2);
                    assert pm.enabled()==(1<<11);
                    pm.ignore=-1;
                }
            }
            // Simulate a previous OS version stopping between two updates.
            pm.states[3]=1;
            int recovered=LauncherIcons.current(c);
            assert pm.enabled()==(1<<recovered);
            java.util.Arrays.fill(pm.states,2);
            assert LauncherIcons.current(c)==0 && pm.enabled()==1;
        }
    }
}"""
}

def switches():
    with TemporaryDirectory() as out:
        sources=[JAVA/'LauncherIcons.java']
        for name,body in STUBS.items():
            package,cls=name.rsplit('.',1)
            file=Path(out)/(cls+'.java')
            file.write_text(f'package {package};\n{body}')
            sources.append(file)
        subprocess.run(['java','-m','jdk.compiler/com.sun.tools.javac.Main','-source','8','-target','8','-Xlint:-options',
                        '-d',out,*sources],check=True)
        subprocess.run(['java','-ea','-cp',out,'org.rootenterprise.ancestral.Probe'],check=True)

if __name__=='__main__':
    manifest()
    switches()
    print('PASS phone and tablet launcher icons, SMS and return filters, API 23–35 icon changes and recovery')

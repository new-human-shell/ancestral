package org.rootenterprise.ancestral;

import android.app.Notification;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Rect;
import android.graphics.Typeface;
import android.os.Build;
import android.widget.RemoteViews;

/** The in-game phone's icons and type, inside Android's own notification
 * frame. Pass only a generic arrival message here, never an address or body. */
final class PixelNotice {
    private PixelNotice() {}

    // tools/build.sh compiles Java and resources in parallel, without an R class.
    private static int id(Context c,String type,String name){
        return c.getResources().getIdentifier(name,type,c.getPackageName());
    }

    static Notification.Builder style(Context c,Notification.Builder builder,String kind,String text){
        boolean what="what".equals(kind),sms="sms".equals(kind),family="family".equals(kind);
        String title=what?"What?":sms?"SMS":family?"Family mail":"Email";
        int tint=what?0xff087e56:sms?0xff135ebb:family?0xff895135:0xffa22b29;
        int icon=id(c,"drawable",what?"notice_what":sms?"notice_sms":"notice_mail");
        builder.setSmallIcon(icon!=0?icon:android.R.drawable.stat_notify_chat)
                .setColor(tint).setContentTitle(title).setContentText(text)
                .setVisibility(Notification.VISIBILITY_SECRET);

        Bitmap sprite=sprite(kind);
        // Keep native scaling and wrapping on phones using larger type, and
        // native decoration on Marshmallow where DecoratedCustomViewStyle is absent.
        if(Build.VERSION.SDK_INT>=24&&c.getResources().getConfiguration().fontScale<=1.1f){
            int layout=id(c,"layout","pixel_notice"),image=id(c,"id","pixel_sprite");
            int label=id(c,"id","pixel_label"),body=id(c,"id","pixel_text");
            if(layout!=0&&image!=0&&label!=0&&body!=0){
                try{
                    RemoteViews row=new RemoteViews(c.getPackageName(),layout);
                    row.setImageViewBitmap(image,sprite);
                    row.setImageViewBitmap(label,plaque(c,title,tint));
                    row.setContentDescription(label,title);
                    row.setTextViewText(body,text);
                    return builder.setStyle(new Notification.DecoratedCustomViewStyle())
                            .setCustomContentView(row).setCustomHeadsUpContentView(row);
                }catch(RuntimeException unavailable){/* Use the standard template if the font is missing. */}
            }
        }
        return builder.setLargeIcon(sprite);
    }

    // A self-contained nameplate keeps the pixel type readable in either
    // system theme. The line below it stays selectable by accessibility tools.
    private static Bitmap plaque(Context c,String title,int tint){
        Paint p=new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setTypeface(Typeface.createFromAsset(c.getAssets(),"fonts/Jersey10-Regular.ttf"));
        p.setTextSize(88);
        Rect ink=new Rect();
        p.getTextBounds(title,0,title.length(),ink);
        int w=ink.width()+64;
        Bitmap bitmap=Bitmap.createBitmap(w,88,Bitmap.Config.ARGB_8888);
        Canvas d=new Canvas(bitmap);
        p.setColor(0xff31233a);
        d.drawRect(8,0,w-8,88,p);d.drawRect(0,8,w,80,p);
        p.setColor(0xffe4a059);
        d.drawRect(8,8,w-8,80,p);
        p.setColor(0xffffe4a7);
        d.drawRect(8,8,w-8,72,p);
        p.setColor(0xfffff8da);
        d.drawRect(16,8,w-16,16,p);
        p.setColor(tint);
        d.drawText(title,32-ink.left,40-ink.centerY(),p);
        return bitmap;
    }

    // Reproduce farm-devices.js appIcon() and farm-mail.js envelope() without
    // starting WebView in the SMS receiver or background job.
    private static Bitmap sprite(String kind){
        Bitmap b=Bitmap.createBitmap(18,18,Bitmap.Config.ARGB_8888);
        Canvas d=new Canvas(b);
        Paint paint=new Paint();
        Rects r=(x,y,w,h,color)->{
            paint.setColor(color);
            d.drawRect(x,y,x+w,y+h,paint);
        };
        boolean what="what".equals(kind),sms="sms".equals(kind);
        if("family".equals(kind)){
            r.fill(1,3,16,12,0xff31233a);
            r.fill(2,4,14,10,0xffffe4a7);
            r.fill(2,13,14,1,0xffe4a059);
            for(int i=0;i<7;i++)for(int x:new int[]{2+i,15-i}){
                int dy=i*5/6;
                r.fill(x,13-dy,1,1,0xffc3834b);
                r.fill(x,5+dy,1,1,0xff895135);
                r.fill(x,4+dy,1,1,0xfffff8da);
            }
        }else{
            int color=what?0xff14b968:sms?0xff1674e4:0xfffffaf4;
            r.fill(2,1,14,16,0xff172336);r.fill(1,3,16,12,0xff172336);
            r.fill(2,1,14,15,color);r.fill(1,3,16,11,color);
            r.fill(3,1,12,1,0x66ffffff);r.fill(3,15,12,1,0x30000000);
            if(what){
                String[] phone={"...*****...","..*.....*..",".*.**....*.","*..**.....*",
                        "*..*......*","*...*.....*","*....*.**.*",".*....***.*",
                        ".*.......*.",".*..*...*..","****.***..."};
                for(int y=0;y<11;y++)for(int x=0;x<11;x++)
                    if(phone[y].charAt(x)=='*')r.fill(3+x,3+y,1,1,0xffffffff);
            }else if(sms){
                r.fill(5,6,10,7,0xff90d4ff);r.fill(12,12,2,2,0xff90d4ff);
                r.fill(3,4,10,6,0xffffffff);r.fill(4,10,2,2,0xffffffff);r.fill(6,10,1,1,0xffffffff);
                for(int x=5;x<=9;x+=2)r.fill(x,7,1,1,0xff1668cd);
            }else{
                r.fill(3,5,3,8,0xff4285f4);r.fill(12,5,3,8,0xff34a853);
                for(int x=0;x<6;x++){
                    int y=4+x*4/5;
                    r.fill(3+x,y,1,3,x<2?0xffc5221f:0xffea4335);
                    r.fill(14-x,y,1,3,x<2?0xfffbbc04:0xffea4335);
                }
            }
        }
        return Bitmap.createScaledBitmap(b,144,144,false);
    }

    private interface Rects { void fill(int x,int y,int width,int height,int color); }
}

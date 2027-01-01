package org.rootenterprise.ancestral;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ServiceInfo;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.MediaPlayer;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import java.io.IOException;

/** Audio handoff while the WebView is hidden. No network or JS-supplied URI.
 * The activity and service exchange the same in-memory track on the main looper.
 * The system may deliver an intent after a quick unlock or task removal, so an
 * intent alone is never authority to open a file or resume playback. */
public final class SoundtrackService extends Service {
    private static final String CHANNEL="local-playback";
    private static final int NOTICE=7164;
    private static int sequence;
    private static Track pending;
    private static SoundtrackService live;

    static final class Track {
        final int id=++sequence;
        final Uri uri;
        final String title,artist;
        final float rate,volume;
        int position;
        boolean playing=true,ended,stopped,error;

        Track(Uri uri,String title,String artist,int position,float rate,float volume){
            this.uri=uri;this.title=title;this.artist=artist;
            this.position=position;this.rate=rate;this.volume=volume;
        }
    }

    static boolean begin(Context context,Track track){
        if(!"content".equals(track.uri.getScheme()))return false;
        if(live!=null)live.finish();
        pending=track;
        Intent start=new Intent(context,SoundtrackService.class).setAction("start").putExtra("id",track.id);
        try{
            if((Build.VERSION.SDK_INT>=26?context.startForegroundService(start):context.startService(start))!=null)return true;
        }catch(RuntimeException unavailable){ /* Keep the WebView as owner. */ }
        pending=null;
        return false;
    }

    static void reclaim(Track track){
        if(pending==track)pending=null;
        if(live!=null&&live.track==track)live.finish();
    }

    private final Handler main=new Handler(Looper.getMainLooper());
    private final AudioAttributes attributes=new AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build();
    private Track track;
    private MediaPlayer player;
    private MediaSession session;
    private AudioManager audio;
    private AudioFocusRequest focus;
    private boolean registered,prepared,seeking,resumeOnGain,focused;
    private int duration;
    private final Runnable idle=this::finish;
    private final BroadcastReceiver unplugged=new BroadcastReceiver(){
        @Override public void onReceive(Context c,Intent i){
            if(AudioManager.ACTION_AUDIO_BECOMING_NOISY.equals(i.getAction()))pause(false);
        }
    };
    private final AudioManager.OnAudioFocusChangeListener focusChanged=change->{
        if(track==null)return;
        if(change==AudioManager.AUDIOFOCUS_GAIN){
            if(resumeOnGain)play();
        }else if(change==AudioManager.AUDIOFOCUS_LOSS)pause(false);
        else if(track.playing)pause(true);
    };

    @Override public IBinder onBind(Intent intent){return null;}

    @Override public int onStartCommand(Intent intent,int flags,int startId){
        int id=intent==null?-1:intent.getIntExtra("id",-1);
        if(pending!=null&&pending.id==id&&"start".equals(intent.getAction())){
            live=this;track=pending;pending=null;
            try{open();}catch(RuntimeException unavailable){fail();}
        }else if(track!=null&&track.id==id)command(intent.getAction());
        else if(track==null)stopSelfResult(startId);
        return START_NOT_STICKY;
    }

    private void open(){
        audio=getSystemService(AudioManager.class);
        if(Build.VERSION.SDK_INT>=26){
            focus=new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                .setAudioAttributes(attributes).setOnAudioFocusChangeListener(focusChanged,main)
                .setWillPauseWhenDucked(true).build();
            getSystemService(NotificationManager.class).createNotificationChannel(
                new NotificationChannel(CHANNEL,"Local playback",NotificationManager.IMPORTANCE_LOW));
        }
        session=new MediaSession(this,"Ancestral");
        session.setFlags(MediaSession.FLAG_HANDLES_MEDIA_BUTTONS|MediaSession.FLAG_HANDLES_TRANSPORT_CONTROLS);
        session.setPlaybackToLocal(attributes);
        session.setSessionActivity(PendingIntent.getActivity(this,NOTICE,new Intent(this,MainActivity.class)
            .setAction(Intent.ACTION_MAIN),PendingIntent.FLAG_IMMUTABLE));
        session.setCallback(new MediaSession.Callback(){
            @Override public void onPlay(){play();}
            @Override public void onPause(){pause(false);}
            @Override public void onStop(){command("stop");}
            @Override public void onRewind(){command("back");}
            @Override public void onFastForward(){command("forward");}
            @Override public void onSeekTo(long position){seek(position);}
            @Override public void onCustomAction(String action,Bundle extras){command(action);}
        },main);
        session.setActive(true);
        metadata();
        state();
        if(Build.VERSION.SDK_INT>=29)startForeground(NOTICE,notice(),ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        else startForeground(NOTICE,notice());
        IntentFilter filter=new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY);
        if(Build.VERSION.SDK_INT>=33)registerReceiver(unplugged,filter,Context.RECEIVER_NOT_EXPORTED);
        else registerReceiver(unplugged,filter);
        registered=true;
        // A document provider can take time to answer. Resolve only the granted
        // descriptor on a worker. All decoder and session operations stay on main.
        Track request=track;
        main.postDelayed(idle,30000);
        new Thread(()->{
            try{
                AssetFileDescriptor fd=getContentResolver().openAssetFileDescriptor(request.uri,"r");
                main.post(()->prepare(request,fd));
            }catch(IOException|RuntimeException denied){
                main.post(()->{if(track==request)fail();});
            }
        },"local-media").start();
    }

    private void prepare(Track request,AssetFileDescriptor fd){
        try(AssetFileDescriptor file=fd){
            if(track!=request)return;
            if(file==null)throw new IOException();
            player=new MediaPlayer();
            player.setAudioAttributes(attributes);
            player.setWakeMode(this,PowerManager.PARTIAL_WAKE_LOCK);
            player.setVolume(track.volume,track.volume);
            if(file.getDeclaredLength()<0)player.setDataSource(file.getFileDescriptor());
            else player.setDataSource(file.getFileDescriptor(),file.getStartOffset(),file.getDeclaredLength());
            player.setOnPreparedListener(p->{
                if(player!=p)return;
                prepared=true;duration=p.getDuration();metadata();
                if(track.position>0)seek(track.position);
                else ready();
            });
            player.setOnSeekCompleteListener(p->{
                if(player!=p)return;
                seeking=false;ready();
            });
            player.setOnCompletionListener(p->{
                if(player!=p)return;
                track.position=duration;track.playing=false;track.ended=true;finish();
            });
            player.setOnErrorListener((p,what,extra)->{if(player==p)fail();return true;});
            player.prepareAsync();
        }catch(IOException|RuntimeException unavailable){if(track==request)fail();}
    }

    private void ready(){
        main.removeCallbacks(idle);
        if(track.playing)play();
        else pause(resumeOnGain);
    }

    private void metadata(){
        session.setMetadata(new MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE,track.title)
            .putString(MediaMetadata.METADATA_KEY_ARTIST,track.artist)
            .putLong(MediaMetadata.METADATA_KEY_DURATION,duration).build());
    }

    private void command(String action){
        if(track==null)return;
        if("stop".equals(action)){track.playing=false;track.stopped=true;finish();}
        else if("play".equals(action))play();
        else if("pause".equals(action))pause(false);
        else if("back".equals(action))seek(position()-5000L);
        else if("forward".equals(action))seek(position()+5000L);
    }

    private int position(){
        if(prepared&&!seeking&&!track.ended){
            try{track.position=player.getCurrentPosition();}catch(IllegalStateException ignored){}
        }
        return track.position;
    }

    private void seek(long to){
        if(!prepared||track==null)return;
        track.position=(int)Math.max(0,Math.min(duration,to));
        try{
            seeking=true;
            if(Build.VERSION.SDK_INT>=26)player.seekTo(track.position,MediaPlayer.SEEK_CLOSEST);
            else player.seekTo(track.position);
            state();
        }catch(RuntimeException unavailable){fail();}
    }

    private void play(){
        if(track==null)return;
        resumeOnGain=false;
        track.playing=true;
        try{
            if(prepared&&!seeking){
                main.removeCallbacks(idle);
                if(!focused){
                    int result=Build.VERSION.SDK_INT>=26?audio.requestAudioFocus(focus):
                        audio.requestAudioFocus(focusChanged,AudioManager.STREAM_MUSIC,AudioManager.AUDIOFOCUS_GAIN);
                    focused=result==AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
                    if(!focused){pause(false);return;}
                }
                if(!player.isPlaying()){
                    if(track.rate!=1f)player.setPlaybackParams(player.getPlaybackParams().setSpeed(track.rate));
                    player.start();
                }
            }
            refresh();
        }catch(RuntimeException unavailable){fail();}
    }

    private void pause(boolean transientLoss){
        if(track==null)return;
        resumeOnGain=transientLoss;
        track.playing=false;
        try{
            if(prepared&&player.isPlaying())player.pause();
            if(!transientLoss)abandon();
            refresh();
            main.removeCallbacks(idle);
            main.postDelayed(idle,10*60*1000);
        }catch(RuntimeException unavailable){fail();}
    }

    private void abandon(){
        if(!focused)return;
        focused=false;
        if(Build.VERSION.SDK_INT>=26)audio.abandonAudioFocusRequest(focus);
        else audio.abandonAudioFocus(focusChanged);
    }

    private void state(){
        int state=!track.playing?PlaybackState.STATE_PAUSED:
            prepared&&!seeking?PlaybackState.STATE_PLAYING:PlaybackState.STATE_BUFFERING;
        session.setPlaybackState(new PlaybackState.Builder()
            .setState(state,position(),state==PlaybackState.STATE_PLAYING?track.rate:0f)
            .setActions(PlaybackState.ACTION_PLAY_PAUSE|PlaybackState.ACTION_PLAY|PlaybackState.ACTION_PAUSE|
                PlaybackState.ACTION_STOP|PlaybackState.ACTION_SEEK_TO|PlaybackState.ACTION_REWIND|PlaybackState.ACTION_FAST_FORWARD)
            .addCustomAction("back","Back five seconds",android.R.drawable.ic_media_rew)
            .addCustomAction("forward","Forward five seconds",android.R.drawable.ic_media_ff)
            .addCustomAction("stop","Stop",android.R.drawable.ic_delete).build());
    }

    private PendingIntent action(String command){
        return PendingIntent.getService(this,track.id,new Intent(this,SoundtrackService.class)
            .setAction(command).putExtra("id",track.id),PendingIntent.FLAG_IMMUTABLE);
    }

    private Notification notice(){
        Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(this,CHANNEL):new Notification.Builder(this);
        return b.setSmallIcon(android.R.drawable.ic_media_play).setCategory(Notification.CATEGORY_TRANSPORT)
            .setShowWhen(false).setOnlyAlertOnce(true).setOngoing(track.playing)
            .setContentTitle(track.title).setContentText(track.artist).setContentIntent(session.getController().getSessionActivity())
            .setDeleteIntent(action("stop")).setVisibility(Notification.VISIBILITY_PUBLIC)
            .addAction(android.R.drawable.ic_media_rew,"Back five seconds",action("back"))
            .addAction(track.playing?android.R.drawable.ic_media_pause:android.R.drawable.ic_media_play,
                track.playing?"Pause":"Play",action(track.playing?"pause":"play"))
            .addAction(android.R.drawable.ic_media_ff,"Forward five seconds",action("forward"))
            .addAction(android.R.drawable.ic_delete,"Stop",action("stop"))
            .setStyle(new Notification.MediaStyle().setMediaSession(session.getSessionToken()).setShowActionsInCompactView(0,1,2))
            .build();
    }

    private void refresh(){
        state();
        getSystemService(NotificationManager.class).notify(NOTICE,notice());
    }

    private void fail(){
        if(track!=null){track.error=true;track.playing=false;}
        finish();
    }

    private void release(){
        main.removeCallbacks(idle);
        if(track!=null)position();
        track=null;prepared=false;seeking=false;resumeOnGain=false;duration=0;
        if(live==this)live=null;
        if(registered){unregisterReceiver(unplugged);registered=false;}
        if(player!=null){player.release();player=null;}
        abandon();
        if(session!=null){session.release();session=null;}
    }

    private void finish(){
        release();
        stopForeground(true);
        stopSelf();
    }

    @Override public void onDestroy(){release();super.onDestroy();}
}

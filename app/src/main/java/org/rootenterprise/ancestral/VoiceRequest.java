package org.rootenterprise.ancestral;

import java.io.IOException;
import java.net.SocketTimeoutException;
import java.net.UnknownHostException;
import java.util.concurrent.TimeUnit;
import javax.net.ssl.SSLException;
import static org.rootenterprise.ancestral.PlanProtocol.*;

/** A single editor request. Never disconnect a login or a rotating refresh token. */
final class VoiceRequest {
    private final PlanProtocol transport=new PlanProtocol();
    private final long started=System.nanoTime();
    private volatile boolean canceled;
    private boolean retried;

    void cancel(){
        canceled=true;
        transport.cancel();
    }
    void check()throws Notice{
        if(canceled)throw new Notice("Canceled.");
    }
    String send(String endpoint,String token,String body)throws Exception{
        return run(()->transport.request(endpoint,token,body,body!=null));
    }

    interface Exchange { String send()throws Exception; }

    // At most one new attempt across model discovery and generation. Avoid
    // replaying a long-running request after a read timeout or user cancellation.
    String run(Exchange request)throws Exception{
        for(;;){
            check();
            try{
                String result=request.send();
                check();
                return result;
            }catch(Exception failure){
                check();
                if(retried || !transientFailure(failure) ||
                        System.nanoTime()-started>TimeUnit.SECONDS.toNanos(50))throw failure;
                retried=true;
                Thread.sleep(450);
            }
        }
    }

    private static boolean transientFailure(Exception e){
        if(e instanceof HttpFailure){
            HttpFailure http=(HttpFailure)e;
            return http.reason.isEmpty()&&(http.code==500||http.code==502||http.code==503||http.code==504);
        }
        if(e instanceof SocketTimeoutException||e instanceof SSLException||e instanceof UnknownHostException)return false;
        return e instanceof IOException||e instanceof InterruptedReply;
    }
}

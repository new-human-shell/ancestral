package org.rootenterprise.ancestral;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.StringReader;
import java.net.SocketTimeoutException;
import java.util.concurrent.atomic.AtomicInteger;
import static org.rootenterprise.ancestral.PlanProtocol.*;

/** Offline cases for the native bridge. No account or server is needed. */
public final class VoiceRequestTest {
    private static void check(boolean value){if(!value)throw new AssertionError();}
    private static void rejected(Exception error,int expected)throws Exception{
        AtomicInteger attempts=new AtomicInteger();
        try{
            new VoiceRequest().run(()->{attempts.incrementAndGet();throw error;});
            throw new AssertionError();
        }catch(Exception result){check(result==error&&attempts.get()==expected);}
    }
    public static void main(String[] args)throws Exception{
        String reply="{\"status\":\"completed\",\"output\":[{\"type\":\"message\",\"role\":\"assistant\","
            +"\"content\":[{\"type\":\"output_text\",\"text\":\"hello\"}]}]}";
        check(jsonReply(reply).equals("hello"));
        try{jsonReply(reply.replace("completed","incomplete"));throw new AssertionError();}
        catch(Notice expected){}
        AtomicInteger attempts=new AtomicInteger();
        VoiceRequest call=new VoiceRequest();
        String result=call.run(()->events(new BufferedReader(new StringReader(
            attempts.incrementAndGet()==1?"data: {\"type\":\"response.output_text.delta\",\"delta\":\"wrong\"}\n\n":
            "data: {\"type\":\"response.completed\",\"response\":"+reply+"}\n\n"))));
        check(result.equals("hello")&&attempts.get()==2);
        try{call.run(()->{attempts.incrementAndGet();throw new IOException();});throw new AssertionError();}
        catch(IOException expected){check(attempts.get()==3);}
        rejected(new HttpFailure(503),2);
        rejected(new HttpFailure(401),1);
        rejected(new HttpFailure(429),1);
        rejected(new SocketTimeoutException(),1);
        rejected(new javax.net.ssl.SSLException("fixture"),1);
        VoiceRequest old=new VoiceRequest();
        try{old.run(()->{old.cancel();throw new IOException();});throw new AssertionError();}
        catch(Notice expected){check(expected.getMessage().equals("Canceled."));}
        try{old.run(()->{throw new AssertionError();});throw new AssertionError();}
        catch(Notice expected){}
        check(new VoiceRequest().run(()->"new").equals("new"));
    }
}

package com.vrgsdaniel.reactorlab;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "BuildInfo")
public class BuildInfoPlugin extends Plugin {
    @PluginMethod
    public void get(PluginCall call) {
        JSObject info = new JSObject();
        info.put("dev", BuildConfig.FLAVOR.equals("dev"));
        info.put("build", BuildConfig.VERSION_CODE);
        info.put("commit", BuildConfig.GIT_COMMIT);
        call.resolve(info);
    }
}

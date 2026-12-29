package com.vrgsdaniel.reactorlab;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(android.os.Bundle state) {
        registerPlugin(BuildInfoPlugin.class);
        super.onCreate(state);
    }
}

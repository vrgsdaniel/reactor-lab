package com.vrgsdaniel.reactorlab;

import static org.junit.Assert.*;

import android.content.Context;
import android.os.SystemClock;
import androidx.test.core.app.ActivityScenario;
import androidx.test.platform.app.InstrumentationRegistry;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;
import org.junit.Test;

public class IdentityTest {
    private String evaluate(ActivityScenario<MainActivity> app, String expression) throws Exception {
        CompletableFuture<String> result = new CompletableFuture<>();
        app.onActivity(activity -> activity.getBridge().getWebView()
            .evaluateJavascript(expression, result::complete));
        return result.get(10, TimeUnit.SECONDS);
    }

    private void waitFor(ActivityScenario<MainActivity> app, String condition) throws Exception {
        long deadline = SystemClock.elapsedRealtime() + 30000;
        while (!"true".equals(evaluate(app, condition))) {
            assertTrue(condition, SystemClock.elapsedRealtime() < deadline);
            Thread.sleep(200);
        }
    }

    private void click(ActivityScenario<MainActivity> app, String label) throws Exception {
        String find = "Array.from(document.querySelectorAll('main a, main button'))"
            + ".find(el => el.textContent.trim() === '" + label + "')";
        waitFor(app, "!!" + find);
        evaluate(app, find + ".click()");
    }

    @Test
    public void identityAndStorage() throws Exception {
        Context context = InstrumentationRegistry.getInstrumentation().getTargetContext();
        String id = context.getPackageName();
        boolean dev = id.equals("com.vrgsdaniel.reactorlab.dev");
        if (!dev) assertEquals("com.vrgsdaniel.reactorlab", id);
        assertEquals(dev ? "Reactor Lab Dev" : "Reactor Lab",
            context.getApplicationInfo().loadLabel(context.getPackageManager()).toString());

        try (ActivityScenario<MainActivity> app = ActivityScenario.launch(MainActivity.class)) {
            long deadline = SystemClock.elapsedRealtime() + 30000;
            while (!"true".equals(evaluate(app, "!!document.querySelector('dialog[aria-labelledby=about] code')"))) {
                // Fresh installs and upgrades from before onboarding start at the introduction.
                evaluate(app, "document.querySelector('.introduction button')?.click()");
                assertTrue("Android build details did not load", SystemClock.elapsedRealtime() < deadline);
                Thread.sleep(250);
            }
            assertEquals(String.valueOf(dev), evaluate(app, "document.querySelector('header').innerText.includes('DEV')"));
            evaluate(app, "document.querySelector('header button[aria-label=\"About Reactor Lab\"]').click()");
            String about = evaluate(app, "document.querySelector('dialog[aria-labelledby=about][open]').innerText");
            assertTrue(about, about.contains(BuildConfig.GIT_COMMIT));
            assertTrue(about, about.contains("Build " + BuildConfig.VERSION_CODE));

            String phase = InstrumentationRegistry.getArguments().getString("phase");
            if ("progress-write".equals(phase) || "progress-read".equals(phase)) {
                evaluate(app, "document.querySelector('dialog[open]').close()");
                evaluate(app, "location.hash = 'home'");
                if ("progress-write".equals(phase)) {
                    click(app, "Explore lessons");
                    click(app, "Start lesson · 5–10 min");
                    click(app, "Make a prediction");
                    click(app, "Carbon with a larger mass number");
                    click(app, "Add a neutron");
                    waitFor(app, "document.body.innerText.includes('Your prediction matches')");
                    app.moveToState(androidx.lifecycle.Lifecycle.State.CREATED);
                    Thread.sleep(2000);
                } else {
                    click(app, "Resume lesson");
                    waitFor(app, "document.body.innerText.includes('Your prediction matches')");
                    click(app, "Explain the pattern");
                    waitFor(app, "document.body.innerText.includes('What makes an isotope?')");
                }
                return;
            }
            assertTrue("Expected write or read phase", "write".equals(phase) || "read".equals(phase));
            if (phase.equals("write")) {
                evaluate(app, "localStorage.setItem('identity-test', '" + id + "')");
            }
            assertEquals(phase + " " + id, "\"" + id + "\"", evaluate(app, "localStorage.getItem('identity-test')"));
            if (phase.equals("read")) {
                evaluate(app, "localStorage.removeItem('identity-test')");
            } else {
                // Instrumentation kills the process on exit. Give WebView time to
                // persist its batched localStorage writes before the cold start.
                app.moveToState(androidx.lifecycle.Lifecycle.State.CREATED);
                Thread.sleep(8000);
            }
        }
    }
}

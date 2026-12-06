package com.hamidprojectapp.quran;

import android.app.Activity;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewParent;
import android.webkit.WebView;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "NativeDashboard")
public class NativeDashboardPlugin extends Plugin {
    private View dashboard;
    private WebView webView;
    private final int green = Color.rgb(7, 63, 53);
    private final int card = Color.rgb(17, 75, 63);
    private final int gold = Color.rgb(224, 190, 112);
    private String lastRead = "Belum ada bacaan terakhir";
    private String dailyVerseArabic = "Memuat ayat pilihan hari ini...";
    private String dailyVerseTranslation = "";
    private String verseSource = "";
    private String prayerTime = "—";
    private String dailyTarget = "104 ayat";

    @Override
    public void load() {
        webView = getBridge().getWebView();
    }

    @PluginMethod
    public void show(PluginCall call) {
        lastRead = call.getString("lastRead", lastRead);
        dailyVerseArabic = call.getString("dailyVerseArabic", dailyVerseArabic);
        dailyVerseTranslation = call.getString("dailyVerseTranslation", dailyVerseTranslation);
        verseSource = call.getString("verseSource", verseSource);
        prayerTime = call.getString("prayerTime", prayerTime);
        dailyTarget = call.getString("dailyTarget", dailyTarget);
        getActivity().runOnUiThread(() -> {
            if (dashboard != null) {
                refreshDashboard();
                call.resolve();
                return;
            }
            dashboard = buildDashboard(getActivity());
            getActivity().addContentView(dashboard, new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
            // Keep the WebView visible underneath as a safety fallback if the native view fails to render.
            call.resolve();
        });
    }

    @PluginMethod
    public void update(PluginCall call) {
        lastRead = call.getString("lastRead", lastRead);
        dailyVerseArabic = call.getString("dailyVerseArabic", dailyVerseArabic);
        dailyVerseTranslation = call.getString("dailyVerseTranslation", dailyVerseTranslation);
        verseSource = call.getString("verseSource", verseSource);
        prayerTime = call.getString("prayerTime", prayerTime);
        dailyTarget = call.getString("dailyTarget", dailyTarget);
        getActivity().runOnUiThread(() -> {
            refreshDashboard();
            call.resolve();
        });
    }

    @PluginMethod
    public void hide(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            if (dashboard != null) {
                ViewParent parent = dashboard.getParent();
                if (parent instanceof ViewGroup) ((ViewGroup) parent).removeView(dashboard);
                dashboard = null;
            }
            if (webView != null) webView.setVisibility(View.VISIBLE);
            call.resolve();
        });
    }

    private int dp(float value) {
        return (int) (value * getContext().getResources().getDisplayMetrics().density + 0.5f);
    }

    private GradientDrawable shape(int color, int radius) {
        GradientDrawable drawable = new GradientDrawable();
        drawable.setColor(color);
        drawable.setCornerRadius(dp(radius));
        return drawable;
    }

    private TextView text(String value, int size, int color, boolean bold) {
        TextView view = new TextView(getContext());
        view.setText(value);
        view.setTextSize(size);
        view.setTextColor(color);
        if (bold) view.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        return view;
    }

    private LinearLayout column() {
        LinearLayout layout = new LinearLayout(getContext());
        layout.setOrientation(LinearLayout.VERTICAL);
        return layout;
    }

    private void addGap(LinearLayout parent, int height) {
        View gap = new View(getContext());
        parent.addView(gap, new LinearLayout.LayoutParams(1, dp(height)));
    }

    private Button action(String label, String destination, boolean primary) {
        Button button = new Button(getContext());
        button.setText(label);
        button.setAllCaps(false);
        button.setTextSize(13);
        button.setTextColor(primary ? green : Color.WHITE);
        button.setBackground(shape(primary ? gold : card, 14));
        button.setOnClickListener(v -> {
            JSObject data = new JSObject();
            data.put("page", destination);
            notifyListeners("navigate", data);
        });
        return button;
    }

    private LinearLayout card(LinearLayout parent) {
        LinearLayout box = column();
        box.setPadding(dp(18), dp(16), dp(18), dp(16));
        box.setBackground(shape(card, 18));
        parent.addView(box, new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        return box;
    }

    private View buildDashboard(Activity activity) {
        LinearLayout root = column();
        root.setBackgroundColor(green);

        LinearLayout header = new LinearLayout(getContext());
        header.setGravity(Gravity.CENTER_VERTICAL);
        header.setPadding(dp(20), dp(18), dp(20), dp(12));
        TextView brand = text("۞   Quran Premium", 20, Color.WHITE, true);
        header.addView(brand, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        root.addView(header);

        ScrollView scroll = new ScrollView(getContext());
        LinearLayout body = column();
        body.setPadding(dp(20), dp(12), dp(20), dp(20));
        scroll.addView(body);
        root.addView(scroll, new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, 0, 1));

        TextView greeting = text("Assalamu’alaikum", 23, Color.WHITE, true);
        body.addView(greeting);
        addGap(body, 18);

        LinearLayout verse = card(body);
        TextView verseTitle = text("AYAT PILIHAN HARI INI", 12, gold, true);
        verseTitle.setGravity(Gravity.CENTER);
        verse.addView(verseTitle);
        addGap(verse, 12);
        TextView verseArabic = text(dailyVerseArabic, 25, Color.WHITE, false);
        verseArabic.setGravity(Gravity.CENTER);
        verseArabic.setLineSpacing(dp(10), 1.0f);
        verseArabic.setTag("dailyVerseArabic");
        verse.addView(verseArabic);
        addGap(verse, 12);
        TextView verseTranslation = text(dailyVerseTranslation, 15, Color.WHITE, false);
        verseTranslation.setGravity(Gravity.CENTER);
        verseTranslation.setTag("dailyVerseTranslation");
        verse.addView(verseTranslation);
        addGap(verse, 10);
        TextView source = text(verseSource, 12, gold, false);
        source.setGravity(Gravity.CENTER);
        source.setTag("verseSource");
        verse.addView(source);
        addGap(body, 12);

        LinearLayout info = new LinearLayout(getContext());
        info.setGravity(Gravity.CENTER_VERTICAL);
        info.setPadding(dp(14), dp(13), dp(14), dp(13));
        info.setBackground(shape(Color.rgb(13, 84, 69), 14));
        TextView prayer = text("Subuh  " + prayerTime, 13, Color.WHITE, true);
        prayer.setTag("prayerTime");
        info.addView(prayer, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        TextView target = text("Tilawah  " + dailyTarget, 13, gold, true);
        target.setTag("dailyTarget");
        info.addView(target);
        body.addView(info);
        addGap(body, 18);

        TextView lastTitle = text("Terakhir dibaca", 18, Color.WHITE, true);
        body.addView(lastTitle);
        addGap(body, 8);
        LinearLayout last = card(body);
        TextView lastText = text(lastRead, 14, Color.WHITE, false);
        lastText.setTag("lastRead");
        last.addView(lastText);
        addGap(last, 10);
        last.addView(action("Lanjutkan membaca", "continue", true));
        addGap(body, 20);

        TextView menuTitle = text("Menu utama", 18, Color.WHITE, true);
        body.addView(menuTitle);
        addGap(body, 10);
        addMenuRow(body, "Mushaf", "quran", "Bookmark", "bookmark");
        addGap(body, 8);
        addMenuRow(body, "Ruang Ibadah", "ibadah", "Tasbih", "tasbih");

        LinearLayout bottom = new LinearLayout(getContext());
        bottom.setGravity(Gravity.CENTER);
        bottom.setPadding(dp(6), dp(8), dp(6), dp(10));
        bottom.setBackgroundColor(Color.rgb(5, 49, 42));
        String[][] items = {{"Beranda","home"},{"Al-Qur’an","quran"},{"Tersimpan","bookmark"},{"Ibadah","ibadah"},{"Lainnya","settings"}};
        for (String[] item : items) {
            Button button = new Button(getContext());
            button.setText(item[0]);
            button.setAllCaps(false);
            button.setTextSize(10);
            button.setTextColor(item[1].equals("home") ? gold : Color.WHITE);
            button.setMinWidth(0);
            button.setPadding(dp(2), 0, dp(2), 0);
            button.setBackgroundColor(Color.TRANSPARENT);
            button.setOnClickListener(v -> {
                if (item[1].equals("home")) return;
                JSObject data = new JSObject();
                data.put("page", item[1]);
                notifyListeners("navigate", data);
            });
            bottom.addView(button, new LinearLayout.LayoutParams(0, dp(52), 1));
        }
        root.addView(bottom);
        return root;
    }

    private void addMenuRow(LinearLayout parent, String first, String firstPage, String second, String secondPage) {
        LinearLayout row = new LinearLayout(getContext());
        row.setOrientation(LinearLayout.HORIZONTAL);
        Button a = action(first, firstPage, false);
        Button b = action(second, secondPage, false);
        LinearLayout.LayoutParams half = new LinearLayout.LayoutParams(0, dp(64), 1);
        half.setMargins(0, 0, dp(6), 0);
        row.addView(a, half);
        LinearLayout.LayoutParams other = new LinearLayout.LayoutParams(0, dp(64), 1);
        other.setMargins(dp(6), 0, 0, 0);
        row.addView(b, other);
        parent.addView(row);
    }

    private void refreshDashboard() {
        if (dashboard == null) return;
        setTaggedText(dashboard, "dailyVerseArabic", dailyVerseArabic);
        setTaggedText(dashboard, "dailyVerseTranslation", dailyVerseTranslation);
        setTaggedText(dashboard, "verseSource", verseSource);
        setTaggedText(dashboard, "prayerTime", "Subuh  " + prayerTime);
        setTaggedText(dashboard, "dailyTarget", "Tilawah  " + dailyTarget);
        setTaggedText(dashboard, "lastRead", lastRead);
    }

    private void setTaggedText(View root, String tag, String value) {
        View found = root.findViewWithTag(tag);
        if (found instanceof TextView) ((TextView) found).setText(value);
    }
}

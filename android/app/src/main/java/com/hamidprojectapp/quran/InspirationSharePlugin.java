package com.hamidprojectapp.quran;

import android.content.Intent;
import android.net.Uri;
import android.util.Base64;

import androidx.core.content.FileProvider;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;

@CapacitorPlugin(name = "InspirationShare")
public class InspirationSharePlugin extends Plugin {
    @PluginMethod
    public void share(PluginCall call) {
        String encoded = call.getString("base64");
        String filename = call.getString("filename", "inspirasi-quran-premium.png");
        if (encoded == null || encoded.trim().isEmpty()) {
            call.reject("Gambar kartu tidak tersedia.");
            return;
        }

        try {
            byte[] imageBytes = Base64.decode(encoded, Base64.DEFAULT);
            File directory = new File(getContext().getCacheDir(), "shared-images");
            if (!directory.exists() && !directory.mkdirs()) {
                call.reject("Folder sementara tidak dapat dibuat.");
                return;
            }

            File imageFile = new File(directory, filename.replaceAll("[^a-zA-Z0-9._-]", "_"));
            try (FileOutputStream output = new FileOutputStream(imageFile)) {
                output.write(imageBytes);
                output.flush();
            }

            Uri imageUri = FileProvider.getUriForFile(
                getContext(),
                getContext().getPackageName() + ".fileprovider",
                imageFile
            );

            Intent sendIntent = new Intent(Intent.ACTION_SEND);
            sendIntent.setType("image/png");
            sendIntent.putExtra(Intent.EXTRA_STREAM, imageUri);
            sendIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            sendIntent.setClipData(android.content.ClipData.newUri(
                getContext().getContentResolver(), "Kartu Inspirasi Ayat", imageUri
            ));

            Intent chooser = Intent.createChooser(sendIntent, "Bagikan kartu inspirasi");
            chooser.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().startActivity(chooser);
            call.resolve();
        } catch (IOException | IllegalArgumentException error) {
            call.reject("Kartu gagal disiapkan untuk dibagikan.", error);
        } catch (Exception error) {
            call.reject("Menu berbagi tidak dapat dibuka.", error);
        }
    }
}

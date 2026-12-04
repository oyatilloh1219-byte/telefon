export interface AndroidSourceFile {
  id: string;
  path: string;
  title: string;
  language: 'xml' | 'kotlin';
  description: string;
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidSourceFile[] = [
  {
    id: 'manifest',
    path: 'app/src/main/AndroidManifest.xml',
    title: 'AndroidManifest.xml',
    language: 'xml',
    description:
      "Qo'ng'iroq, SMS, kontaktlar va audio ruxsatlari hamda BroadcastReceiver e'lonlari.",
    content: `<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.example.ovozliyardamchi">

    <uses-permission android:name="android.permission.READ_PHONE_STATE" />
    <uses-permission android:name="android.permission.ANSWER_PHONE_CALLS" />
    <uses-permission android:name="android.permission.READ_CONTACTS" />
    <uses-permission android:name="android.permission.RECEIVE_SMS" />
    <uses-permission android:name="android.permission.READ_SMS" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />

    <application
        android:allowBackup="true"
        android:label="Ovozli Yordamchi"
        android:theme="@style/Theme.Material3.DayNight.NoActionBar">

        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- SMS kelganda ushlash -->
        <receiver
            android:name=".SmsReceiver"
            android:exported="true"
            android:permission="android.permission.BROADCAST_SMS">
            <intent-filter>
                <action android:name="android.provider.Telephony.SMS_RECEIVED" />
            </intent-filter>
        </receiver>

        <!-- Qo'ng'iroq holatini ushlash -->
        <receiver
            android:name=".CallStateReceiver"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.PHONE_STATE" />
            </intent-filter>
        </receiver>

    </application>
</manifest>`,
  },
  {
    id: 'contact_helper',
    path: 'app/src/main/java/com/example/ovozliyardamchi/ContactHelper.kt',
    title: 'ContactHelper.kt',
    language: 'kotlin',
    description:
      "Kiruvchi telefon raqami bo'yicha kontaktlar kitobidan ismni qidiruvchi obyekt.",
    content: `package com.example.ovozliyardamchi

import android.content.Context
import android.net.Uri
import android.provider.ContactsContract

object ContactHelper {
    fun getContactName(context: Context, phoneNumber: String?): String {
        if (phoneNumber.isNullOrBlank()) return "Noma'lum raqam"

        val uri = Uri.withAppendedPath(
            ContactsContract.PhoneLookup.CONTENT_FILTER_URI,
            Uri.encode(phoneNumber)
        )
        val projection = arrayOf(ContactsContract.PhoneLookup.DISPLAY_NAME)

        context.contentResolver.query(uri, projection, null, null, null)?.use { cursor ->
            if (cursor.moveToFirst()) {
                val index = cursor.getColumnIndex(ContactsContract.PhoneLookup.DISPLAY_NAME)
                if (index >= 0) {
                    return cursor.getString(index)
                }
            }
        }
        return phoneNumber
    }
}`,
  },
  {
    id: 'voice_controller',
    path: 'app/src/main/java/com/example/ovozliyardamchi/VoiceController.kt',
    title: 'VoiceController.kt',
    language: 'kotlin',
    description:
      "TextToSpeech, SpeechRecognizer, qo'ng'iroqqa javob berish va dinamikni yoqish boshqaruvchisi.",
    content: `package com.example.ovozliyardamchi

import android.content.Context
import android.content.Intent
import android.media.AudioManager
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.speech.tts.TextToSpeech
import android.telecom.TelecomManager
import java.util.Locale

class VoiceController(
    private val context: Context,
    private val onStatusChange: (String) -> Unit
) {
    private var tts: TextToSpeech? = null
    private var isTtsReady = false
    private var speechRecognizer: SpeechRecognizer? = null

    init {
        tts = TextToSpeech(context) { status ->
            if (status == TextToSpeech.SUCCESS) {
                val uzLocale = Locale("uz", "UZ")
                val res = tts?.setLanguage(uzLocale)
                if (res == TextToSpeech.LANG_MISSING_DATA || res == TextToSpeech.LANG_NOT_SUPPORTED) {
                    tts?.language = Locale.getDefault()
                }
                isTtsReady = true
            }
        }
    }

    fun speak(text: String) {
        if (isTtsReady) {
            tts?.speak(text, TextToSpeech.QUEUE_FLUSH, null, "utterance_id")
        }
        onStatusChange(text)
    }

    fun startListeningForCallCommands() {
        if (!SpeechRecognizer.isRecognitionAvailable(context)) {
            onStatusChange("Ovoz tanish mavjud emas")
            return
        }

        speechRecognizer?.destroy()
        speechRecognizer = SpeechRecognizer.createSpeechRecognizer(context).apply {
            setRecognitionListener(object : RecognitionListener {
                override fun onResults(results: Bundle?) {
                    val matches = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                    val heard = matches?.joinToString(" ")?.lowercase() ?: ""
                    onStatusChange("Eshitildi: $heard")

                    if (heard.contains("alo") || heard.contains("ol") || heard.contains("labbay")) {
                        answerIncomingCall()
                    }
                    if (heard.contains("baland") || heard.contains("dinamik") || heard.contains("karnay")) {
                        enableSpeakerphone(true)
                    }
                }

                override fun onError(error: Int) {
                    onStatusChange("Buyruq eshitilmadi (kod: $error)")
                }

                override fun onReadyForSpeech(params: Bundle?) {}
                override fun onBeginningOfSpeech() {}
                override fun onRmsChanged(rmsdB: Float) {}
                override fun onBufferReceived(buffer: ByteArray?) {}
                override fun onEndOfSpeech() {}
                override fun onPartialResults(partialResults: Bundle?) {}
                override fun onEvent(eventType: Int, params: Bundle?) {}
            })
        }

        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            putExtra(RecognizerIntent.EXTRA_LANGUAGE, "uz-UZ")
            putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 3)
        }
        speechRecognizer?.startListening(intent)
    }

    @Suppress("MissingPermission")
    fun answerIncomingCall() {
        try {
            val telecomManager = context.getSystemService(Context.TELECOM_SERVICE) as TelecomManager
            telecomManager.acceptRingingCall()
            speak("Qo'ng'iroq olindi")
        } catch (e: Exception) {
            onStatusChange("Qo'ng'iroqni olishda xato: \${e.message}")
        }
    }

    fun enableSpeakerphone(enable: Boolean) {
        val audioManager = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
        audioManager.mode = AudioManager.MODE_IN_CALL
        audioManager.isSpeakerphoneOn = enable
        if (enable) {
            speak("Dinamik yoqildi")
        }
    }

    fun release() {
        speechRecognizer?.destroy()
        tts?.stop()
        tts?.shutdown()
    }
}`,
  },
  {
    id: 'call_receiver',
    path: 'app/src/main/java/com/example/ovozliyardamchi/CallStateReceiver.kt',
    title: 'CallStateReceiver.kt',
    language: 'kotlin',
    description:
      "Kiruvchi qo'ng'iroq kelganda ismni o'qiydigan va ovozli buyruqni tinglaydigan receiver.",
    content: `package com.example.ovozliyardamchi

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.telephony.TelephonyManager

class CallStateReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != TelephonyManager.ACTION_PHONE_STATE_CHANGED) return

        val state = intent.getStringExtra(TelephonyManager.EXTRA_STATE)
        val incomingNumber = intent.getStringExtra(TelephonyManager.EXTRA_INCOMING_NUMBER)

        if (state == TelephonyManager.EXTRA_STATE_RINGING) {
            val callerName = ContactHelper.getContactName(context, incomingNumber)
            val controller = VoiceController(context) {}
            controller.speak("$callerName qo'ng'iroq qilyapti. Javob berish uchun alo deng.")
            controller.startListeningForCallCommands()
        }
    }
}`,
  },
  {
    id: 'sms_receiver',
    path: 'app/src/main/java/com/example/ovozliyardamchi/SmsReceiver.kt',
    title: 'SmsReceiver.kt',
    language: 'kotlin',
    description:
      "Yangi SMS kelganda jo'natuvchi ismi va xabar matnini ovozda o'quvchi receiver.",
    content: `package com.example.ovozliyardamchi

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.provider.Telephony

class SmsReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Telephony.Sms.Intents.SMS_RECEIVED_ACTION) return

        val messages = Telephony.Sms.Intents.getMessagesFromIntent(intent)
        if (messages.isNullOrEmpty()) return

        val senderNumber = messages[0].originatingAddress
        val senderName = ContactHelper.getContactName(context, senderNumber)
        val fullBody = messages.joinToString(" ") { it.messageBody }

        val controller = VoiceController(context) {}
        controller.speak("$senderName dan SMS keldi: $fullBody")
    }
}`,
  },
  {
    id: 'main_activity',
    path: 'app/src/main/java/com/example/ovozliyardamchi/MainActivity.kt',
    title: 'MainActivity.kt',
    language: 'kotlin',
    description:
      "Asosiy oyna: ruxsatlarni so'rash, sinov ovozi va dinamik tugmalarini boshqarish.",
    content: `package com.example.ovozliyardamchi

import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.widget.Button
import android.widget.TextView
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat

class MainActivity : AppCompatActivity() {

    private lateinit var statusText: TextView
    private lateinit var voiceController: VoiceController

    private val permissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { grants ->
        val allGranted = grants.values.all { it }
        statusText.text = if (allGranted) {
            "Barcha ruxsatlar berildi. Ilova tayyor!"
        } else {
            "Ba'zi ruxsatlar berilmadi. Sozlamalardan yoqing."
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        statusText = findViewById(R.id.statusText)
        val btnTestSpeak = findViewById<Button>(R.id.btnTestSpeak)
        val btnSpeaker = findViewById<Button>(R.id.btnSpeaker)

        voiceController = VoiceController(this) { msg ->
            runOnUiThread { statusText.text = msg }
        }

        btnTestSpeak.setOnClickListener {
            voiceController.speak("Sinov: Alisher qo'ng'iroq qilyapti")
        }

        btnSpeaker.setOnClickListener {
            voiceController.enableSpeakerphone(true)
        }

        requestNeededPermissions()
    }

    private fun requestNeededPermissions() {
        val needed = mutableListOf(
            Manifest.permission.READ_PHONE_STATE,
            Manifest.permission.READ_CONTACTS,
            Manifest.permission.RECEIVE_SMS,
            Manifest.permission.READ_SMS,
            Manifest.permission.RECORD_AUDIO,
            Manifest.permission.MODIFY_AUDIO_SETTINGS
        )
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            needed.add(Manifest.permission.ANSWER_PHONE_CALLS)
        }

        val missing = needed.filter {
            ContextCompat.checkSelfPermission(this, it) != PackageManager.PERMISSION_GRANTED
        }
        if (missing.isNotEmpty()) {
            permissionLauncher.launch(missing.toTypedArray())
        } else {
            statusText.text = "Ilova faol va kutish rejimida."
        }
    }

    override fun onDestroy() {
        voiceController.release()
        super.onDestroy()
    }
}`,
  },
  {
    id: 'activity_main_xml',
    path: 'app/src/main/res/layout/activity_main.xml',
    title: 'activity_main.xml',
    language: 'xml',
    description:
      "MainActivity uchun Material 3 XML maketi (statusText, btnTestSpeak, btnSpeaker).",
    content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:gravity="center_vertical"
    android:orientation="vertical"
    android:padding="24dp">

    <TextView
        android:id="@+id/titleText"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:text="Ovozli Yordamchi"
        android:textSize="26sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/statusText"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="12dp"
        android:layout_marginBottom="24dp"
        android:text="Ruxsatlar tekshirilmoqda..."
        android:textSize="16sp" />

    <com.google.android.material.button.MaterialButton
        android:id="@+id/btnTestSpeak"
        android:layout_width="match_parent"
        android:layout_height="52dp"
        android:text="Ovozni sinash" />

    <com.google.android.material.button.MaterialButton
        android:id="@+id/btnSpeaker"
        style="@style/Widget.Material3.Button.OutlinedButton"
        android:layout_width="match_parent"
        android:layout_height="52dp"
        android:layout_marginTop="12dp"
        android:text="Dinamikni yoqish" />

</LinearLayout>`,
  },
];

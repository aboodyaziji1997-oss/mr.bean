package sy.mrbean.latakia

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import com.google.android.gms.location.Geofence
import com.google.android.gms.location.GeofencingEvent

class MrBeanGeofenceReceiver : BroadcastReceiver() {

    companion object {
        private const val CHANNEL_ID = "mrbean_proximity_channel"
        private const val COOLDOWN_MS = 60L * 60L * 1000L // ساعة واحدة لمنع تكرار الإشعار
    }

    override fun onReceive(context: Context, intent: Intent) {
        val event = GeofencingEvent.fromIntent(intent) ?: return
        if (event.hasError()) return

        if (event.geofenceTransition != Geofence.GEOFENCE_TRANSITION_ENTER) return
        val triggered = event.triggeringGeofences ?: return

        createChannel(context)
        val prefs = context.getSharedPreferences("mrbean_geofence_prefs", Context.MODE_PRIVATE)
        val now = System.currentTimeMillis()

        for (geofence in triggered) {
            val id = geofence.requestId
            val lastShown = prefs.getLong("last_shown_$id", 0L)
            if (now - lastShown < COOLDOWN_MS) continue

            val title = prefs.getString("title_$id", "هل تناولت قهوتك اليوم؟ اشتقنا لك")
                ?: "هل تناولت قهوتك اليوم؟ اشتقنا لك"
            val body = prefs.getString("body_$id", "أنت بالقرب من فرع Mr.Bean — قهوتك بانتظارك.")
                ?: "أنت بالقرب من فرع Mr.Bean — قهوتك بانتظارك."

            prefs.edit().putLong("last_shown_$id", now).apply()
            showNotification(context, id.hashCode(), title, body)
        }
    }

    private fun createChannel(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "إشعارات القرب من فروع Mr.Bean",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "يصلك إشعار ترحيبي عند اقترابك من فرعي شارع 8 آذار أو الكورنيش الجنوبي."
            }
            val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            manager.createNotificationChannel(channel)
        }
    }

    private fun showNotification(context: Context, notificationId: Int, title: String, body: String) {
        val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
        val pendingIntent = if (launchIntent != null) {
            PendingIntent.getActivity(
                context,
                notificationId,
                launchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
        } else null

        val notification = NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_dialog_map)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .apply { if (pendingIntent != null) setContentIntent(pendingIntent) }
            .build()

        try {
            NotificationManagerCompat.from(context).notify(notificationId, notification)
        } catch (_: SecurityException) {
            // لم يمنح المستخدم صلاحية الإشعارات
        }
    }
}

package sy.mrbean.latakia

import android.Manifest
import android.app.PendingIntent
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.content.ContextCompat
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.getcapacitor.annotation.Permission
import com.getcapacitor.annotation.PermissionCallback
import com.google.android.gms.location.Geofence
import com.google.android.gms.location.GeofencingClient
import com.google.android.gms.location.GeofencingRequest
import com.google.android.gms.location.LocationServices

@CapacitorPlugin(
    name = "MrBeanGeofence",
    permissions = [
        Permission(
            alias = "location",
            strings = [
                Manifest.permission.ACCESS_FINE_LOCATION,
                Manifest.permission.ACCESS_COARSE_LOCATION
            ]
        ),
        Permission(
            alias = "background",
            strings = [Manifest.permission.ACCESS_BACKGROUND_LOCATION]
        ),
        Permission(
            alias = "notifications",
            strings = [Manifest.permission.POST_NOTIFICATIONS]
        )
    ]
)
class MrBeanGeofencePlugin : Plugin() {

    private lateinit var geofencingClient: GeofencingClient

    override fun load() {
        geofencingClient = LocationServices.getGeofencingClient(context)
    }

    private fun geofencePendingIntent(): PendingIntent {
        val intent = Intent(context, MrBeanGeofenceReceiver::class.java)
        val flags = PendingIntent.FLAG_UPDATE_CURRENT or
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) PendingIntent.FLAG_MUTABLE else 0
        return PendingIntent.getBroadcast(context, 4001, intent, flags)
    }

    @PluginMethod
    override fun requestPermissions(call: PluginCall) {
        val hasFine = ContextCompat.checkSelfPermission(
            context, Manifest.permission.ACCESS_FINE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        val hasBg = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            ContextCompat.checkSelfPermission(
                context, Manifest.permission.ACCESS_BACKGROUND_LOCATION
            ) == PackageManager.PERMISSION_GRANTED
        } else true
        val hasNotif = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(
                context, Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
        } else true

        if (!hasFine) {
            requestPermissionForAlias("location", call, "onLocationPermissionResult")
            return
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q && !hasBg) {
            requestPermissionForAlias("background", call, "onBackgroundPermissionResult")
            return
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && !hasNotif) {
            requestPermissionForAlias("notifications", call, "onNotificationPermissionResult")
            return
        }
        resolvePermissionStatus(call)
    }

    @PermissionCallback
    private fun onLocationPermissionResult(call: PluginCall) {
        val hasFine = ContextCompat.checkSelfPermission(
            context, Manifest.permission.ACCESS_FINE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        if (hasFine && Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            requestPermissionForAlias("background", call, "onBackgroundPermissionResult")
            return
        }
        resolvePermissionStatus(call)
    }

    @PermissionCallback
    private fun onBackgroundPermissionResult(call: PluginCall) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            requestPermissionForAlias("notifications", call, "onNotificationPermissionResult")
            return
        }
        resolvePermissionStatus(call)
    }

    @PermissionCallback
    private fun onNotificationPermissionResult(call: PluginCall) {
        resolvePermissionStatus(call)
    }

    private fun resolvePermissionStatus(call: PluginCall) {
        val hasFine = ContextCompat.checkSelfPermission(
            context, Manifest.permission.ACCESS_FINE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        val hasBg = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            ContextCompat.checkSelfPermission(
                context, Manifest.permission.ACCESS_BACKGROUND_LOCATION
            ) == PackageManager.PERMISSION_GRANTED
        } else hasFine
        val hasNotif = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(
                context, Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
        } else true

        val locationState = when {
            hasBg -> "granted"
            hasFine -> "when-in-use"
            else -> "denied"
        }
        val res = JSObject()
        res.put("location", locationState)
        res.put("notifications", if (hasNotif) "granted" else "denied")
        call.resolve(res)
    }

    @PluginMethod
    fun syncGeofences(call: PluginCall) {
        val regions = call.getArray("regions")
        if (regions == null || regions.length() == 0) {
            clearGeofences(call)
            return
        }

        val hasFine = ContextCompat.checkSelfPermission(
            context, Manifest.permission.ACCESS_FINE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        if (!hasFine) {
            call.reject("LOCATION_PERMISSION_REQUIRED")
            return
        }

        val prefs = context.getSharedPreferences("mrbean_geofence_prefs", 0).edit()
        val geofences = mutableListOf<Geofence>()

        for (i in 0 until regions.length()) {
            val obj = regions.getJSONObject(i)
            val id = obj.getString("id")
            val lat = obj.getDouble("lat")
            val lng = obj.getDouble("lng")
            val radius = obj.getDouble("radiusMeters").toFloat()
            val title = obj.optString("notificationTitle", "هل تناولت قهوتك اليوم؟ اشتقنا لك")
            val body = obj.optString("notificationBody", "أنت بالقرب من فرع Mr.Bean")

            prefs.putString("title_$id", title)
            prefs.putString("body_$id", body)

            geofences.add(
                Geofence.Builder()
                    .setRequestId(id)
                    .setCircularRegion(lat, lng, radius)
                    .setExpirationDuration(Geofence.NEVER_EXPIRE)
                    .setTransitionTypes(Geofence.GEOFENCE_TRANSITION_ENTER)
                    .build()
            )
        }
        prefs.apply()

        val request = GeofencingRequest.Builder()
            .setInitialTrigger(GeofencingRequest.INITIAL_TRIGGER_ENTER)
            .addGeofences(geofences)
            .build()

        val pendingIntent = geofencePendingIntent()
        geofencingClient.removeGeofences(pendingIntent).addOnCompleteListener {
            try {
                geofencingClient.addGeofences(request, pendingIntent)
                    .addOnSuccessListener {
                        val res = JSObject()
                        res.put("activeCount", geofences.size)
                        call.resolve(res)
                    }
                    .addOnFailureListener { e ->
                        call.reject("GEOFENCE_REGISTER_FAILED: ${e.message}")
                    }
            } catch (sec: SecurityException) {
                call.reject("LOCATION_PERMISSION_REQUIRED")
            }
        }
    }

    @PluginMethod
    fun clearGeofences(call: PluginCall) {
        geofencingClient.removeGeofences(geofencePendingIntent())
            .addOnCompleteListener {
                val res = JSObject()
                res.put("activeCount", 0)
                call.resolve(res)
            }
    }
}

package com.fourandsquare.game

import android.content.Context
import android.os.Bundle
import com.facebook.FacebookSdk
import com.facebook.appevents.AppEventsConstants
import com.facebook.appevents.AppEventsLogger
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin

@CapacitorPlugin(name = "MetaEvents")
class MetaEventsPlugin : Plugin() {

    private var isEnabled: Boolean = false
    private var activateSent: Boolean = false

    @PluginMethod
    fun getTcfConsent(call: PluginCall) {
        val prefs = context.getSharedPreferences("${context.packageName}_preferences", Context.MODE_PRIVATE)
        val rawGdpr = prefs.all["IABTCF_gdprApplies"]
        val gdprApplies = when (rawGdpr) {
            is Int -> rawGdpr
            is Number -> rawGdpr.toInt()
            is String -> rawGdpr.toIntOrNull() ?: -1
            else -> -1
        }
        val purposeConsents = prefs.getString("IABTCF_PurposeConsents", "") ?: ""
        val result = JSObject()
        result.put("gdprApplies", gdprApplies)
        result.put("purposeConsents", purposeConsents)
        call.resolve(result)
    }

    @PluginMethod
    fun enable(call: PluginCall) {
        val appId = runCatching { context.getString(R.string.facebook_app_id) }.getOrDefault("").trim()
        val clientToken = runCatching { context.getString(R.string.facebook_client_token) }.getOrDefault("").trim()
        if (appId.isEmpty() || clientToken.isEmpty()) {
            val result = JSObject()
            result.put("enabled", false)
            call.resolve(result)
            return
        }

        if (!FacebookSdk.isInitialized()) {
            @Suppress("DEPRECATION")
            FacebookSdk.fullyInitialize()
        }
        FacebookSdk.setAutoInitEnabled(true)
        FacebookSdk.setAutoLogAppEventsEnabled(true)
        FacebookSdk.setAdvertiserIDCollectionEnabled(true)
        isEnabled = true

        if (!activateSent) {
            activateSent = true
            activity?.application?.let { AppEventsLogger.activateApp(it) }
        }

        val result = JSObject()
        result.put("enabled", true)
        call.resolve(result)
    }

    @PluginMethod
    fun disable(call: PluginCall) {
        isEnabled = false
        if (FacebookSdk.isInitialized()) {
            FacebookSdk.setAutoLogAppEventsEnabled(false)
            FacebookSdk.setAdvertiserIDCollectionEnabled(false)
        }
        call.resolve()
    }

    @PluginMethod
    fun logEvent(call: PluginCall) {
        if (!isEnabled || !FacebookSdk.isInitialized()) {
            call.resolve()
            return
        }
        val name = call.getString("name")?.trim().orEmpty()
        if (name.isEmpty()) {
            call.resolve()
            return
        }
        val bundle = jsObjectToBundle(call.getObject("params"))
        AppEventsLogger.newLogger(context).logEvent(name, bundle)
        call.resolve()
    }

    @PluginMethod
    fun logAdImpression(call: PluginCall) {
        if (!isEnabled || !FacebookSdk.isInitialized()) {
            call.resolve()
            return
        }
        val bundle = Bundle()
        val format = call.getString("format")?.trim().orEmpty()
        if (format.isNotEmpty()) {
            bundle.putString(AppEventsConstants.EVENT_PARAM_AD_TYPE, format)
        }
        val valueMicros = call.getDouble("valueMicros")
        val currency = call.getString("currency")?.trim().orEmpty()
        val logger = AppEventsLogger.newLogger(context)
        if (valueMicros != null && valueMicros > 0.0 && currency.isNotEmpty()) {
            bundle.putString(AppEventsConstants.EVENT_PARAM_CURRENCY, currency)
            logger.logEvent(AppEventsConstants.EVENT_NAME_AD_IMPRESSION, valueMicros / 1_000_000.0, bundle)
        } else {
            logger.logEvent(AppEventsConstants.EVENT_NAME_AD_IMPRESSION, bundle)
        }
        call.resolve()
    }

    private fun jsObjectToBundle(params: JSObject?): Bundle {
        val bundle = Bundle()
        if (params == null) return bundle
        val keys = params.keys()
        while (keys.hasNext()) {
            val key = keys.next()
            when (val value = params.opt(key)) {
                is String -> bundle.putString(key, value)
                is Int -> bundle.putInt(key, value)
                is Long -> bundle.putLong(key, value)
                is Double -> bundle.putDouble(key, value)
                is Float -> bundle.putDouble(key, value.toDouble())
                is Boolean -> bundle.putBoolean(key, value)
            }
        }
        return bundle
    }
}

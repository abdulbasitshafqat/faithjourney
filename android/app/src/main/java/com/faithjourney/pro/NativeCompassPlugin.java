package com.faithjourney.pro;

import android.hardware.GeomagneticField;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.view.Display;
import android.view.Surface;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "NativeCompass")
public class NativeCompassPlugin extends Plugin implements SensorEventListener {
    private final float[] rotationMatrix = new float[9];
    private final float[] displayMatrix = new float[9];
    private final float[] orientation = new float[3];

    private SensorManager sensorManager;
    private Sensor rotationSensor;
    private double latitude;
    private double longitude;
    private double altitude;
    private boolean listening;
    private boolean resumeAfterPause;

    @PluginMethod
    public synchronized void start(PluginCall call) {
        Double nextLatitude = call.getDouble("latitude");
        Double nextLongitude = call.getDouble("longitude");
        Double nextAltitude = call.getDouble("altitude", 0.0);
        if (nextLatitude == null || nextLongitude == null
            || !Double.isFinite(nextLatitude) || !Double.isFinite(nextLongitude)
            || Math.abs(nextLatitude) > 90 || Math.abs(nextLongitude) > 180) {
            call.reject("A valid location is required to correct the compass to true north.");
            return;
        }

        latitude = nextLatitude;
        longitude = nextLongitude;
        altitude = nextAltitude == null ? 0.0 : nextAltitude;

        if (sensorManager == null) {
            sensorManager = (SensorManager) getContext().getSystemService(android.content.Context.SENSOR_SERVICE);
        }
        if (sensorManager == null) {
            call.reject("This device's compass sensor is unavailable.");
            return;
        }

        rotationSensor = sensorManager.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
        if (rotationSensor == null) {
            rotationSensor = sensorManager.getDefaultSensor(Sensor.TYPE_GEOMAGNETIC_ROTATION_VECTOR);
        }
        if (rotationSensor == null) {
            call.reject("This device does not provide an absolute compass sensor.");
            return;
        }

        stopListening();
        listening = sensorManager.registerListener(this, rotationSensor, SensorManager.SENSOR_DELAY_UI);
        resumeAfterPause = false;
        if (!listening) {
            call.reject("Android could not start the compass sensor.");
            return;
        }
        call.resolve();
    }

    @PluginMethod
    public synchronized void stop(PluginCall call) {
        stopListening();
        resumeAfterPause = false;
        call.resolve();
    }

    @Override
    public void onSensorChanged(SensorEvent event) {
        if (event.sensor.getType() != Sensor.TYPE_ROTATION_VECTOR
            && event.sensor.getType() != Sensor.TYPE_GEOMAGNETIC_ROTATION_VECTOR) {
            return;
        }

        SensorManager.getRotationMatrixFromVector(rotationMatrix, event.values);
        float[] matrix = rotationMatrix;
        int axisX = SensorManager.AXIS_X;
        int axisY = SensorManager.AXIS_Y;
        Display display = getActivity().getWindowManager().getDefaultDisplay();
        int displayRotation = display.getRotation();
        if (displayRotation == Surface.ROTATION_90) {
            axisX = SensorManager.AXIS_Y;
            axisY = SensorManager.AXIS_MINUS_X;
        } else if (displayRotation == Surface.ROTATION_180) {
            axisX = SensorManager.AXIS_MINUS_X;
            axisY = SensorManager.AXIS_MINUS_Y;
        } else if (displayRotation == Surface.ROTATION_270) {
            axisX = SensorManager.AXIS_MINUS_Y;
            axisY = SensorManager.AXIS_X;
        }
        if (displayRotation != Surface.ROTATION_0) {
            if (!SensorManager.remapCoordinateSystem(rotationMatrix, axisX, axisY, displayMatrix)) {
                return;
            }
            matrix = displayMatrix;
        }

        SensorManager.getOrientation(matrix, orientation);
        double magneticHeading = normalize(Math.toDegrees(orientation[0]));
        GeomagneticField field = new GeomagneticField(
            (float) latitude,
            (float) longitude,
            (float) altitude,
            System.currentTimeMillis()
        );
        double declination = field.getDeclination();
        double trueHeading = normalize(magneticHeading + declination);

        JSObject payload = new JSObject();
        payload.put("trueHeading", trueHeading);
        payload.put("magneticHeading", magneticHeading);
        payload.put("declination", declination);
        payload.put("accuracy", event.accuracy);
        notifyListeners("heading", payload);
    }

    @Override
    public void onAccuracyChanged(Sensor sensor, int accuracy) {
        // The next heading event includes the latest platform-reported accuracy.
    }

    @Override
    protected synchronized void handleOnPause() {
        super.handleOnPause();
        resumeAfterPause = listening;
        stopListening();
    }

    @Override
    protected synchronized void handleOnResume() {
        super.handleOnResume();
        if (resumeAfterPause && sensorManager != null && rotationSensor != null) {
            listening = sensorManager.registerListener(this, rotationSensor, SensorManager.SENSOR_DELAY_UI);
        }
    }

    @Override
    protected synchronized void handleOnDestroy() {
        super.handleOnDestroy();
        stopListening();
    }

    private synchronized void stopListening() {
        if (sensorManager != null && listening) {
            sensorManager.unregisterListener(this);
        }
        listening = false;
    }

    private static double normalize(double degrees) {
        return (degrees % 360.0 + 360.0) % 360.0;
    }
}

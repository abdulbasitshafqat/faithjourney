import { registerPlugin, type PluginListenerHandle } from "@capacitor/core";

export interface NativeCompassHeading {
    trueHeading: number;
    magneticHeading: number;
    declination: number;
    accuracy: number;
}

interface NativeCompassPlugin {
    start(options: { latitude: number; longitude: number; altitude?: number }): Promise<void>;
    stop(): Promise<void>;
    addListener(eventName: "heading", listener: (heading: NativeCompassHeading) => void): Promise<PluginListenerHandle>;
}

export const NativeCompass = registerPlugin<NativeCompassPlugin>("NativeCompass");

import * as Cesium from 'cesium';

class CesiumCamera {
    static flyto(viewer, longitude, latitude, height = 10000, heading = 0, pitch = -90, roll = 0) {
        viewer.camera.flyTo({
            destination: Cesium.Cartesian3.fromDegrees(longitude, latitude, height),
            orientation: {
                heading: Cesium.Math.toRadians(heading),
                pitch: Cesium.Math.toRadians(pitch),
                roll: roll
            }
        });
    }

    static flytoantipodes(viewer, longitude, latitude, height = 50000, heading = 0, pitch = -90, roll = 0) {
        const antilongitude = -Math.sign(longitude) * (180 - Math.abs(longitude));
        const antilatitude = -latitude;
        viewer.camera.flyTo({
            destination: Cesium.Cartesian3.fromDegrees(antilongitude, antilatitude, height),
            orientation: {
                heading: Cesium.Math.toRadians(heading),
                pitch: Cesium.Math.toRadians(pitch),
                roll: roll
            }
        });
    }

    static mousePosition(viewer, onChange) {
        if (!viewer) return null;

        const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
        handler.setInputAction((movement) => {
            const cartesian = viewer.scene.pickPosition(movement.endPosition);
            if (!Cesium.defined(cartesian)) return;

            const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
            const longitude = Cesium.Math.toDegrees(cartographic.longitude);
            const latitude = Cesium.Math.toDegrees(cartographic.latitude);
            const height = cartographic.height;

            if (onChange) {
                onChange({
                    longitude,
                    latitude,
                    height,
                });
            }
        }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

        return handler;
    }
}

export default CesiumCamera;

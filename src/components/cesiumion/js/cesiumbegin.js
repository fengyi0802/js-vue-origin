/*---gis@jou.edu.cn---*/
import * as Cesium from "cesium";

class CesiumBegin {
    static ning(container) {
        const options = {
            infoBox: true,
            vrButton: false,
            timeline: false,
            animation: false,
            homeButton: false,
            scene3DOnly: true,
            shouldAnimate: true,
            baseLayerPicker: false,
            sceneModePicker: false,
            imageryProvider: false,
            fullscreenButton: false,
            projectionPicker: false,
            selectionIndicator: true,
            navigationHelpButton: false,
            sceneMode: Cesium.SceneMode.SCENE3D,
            navigationInstructionsInitiallyVisible: false,
            geocoder: Cesium.IonGeocodeProviderType.GOOGLE,
        };

        Cesium.Ion.defaultAccessToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJjYTk2ZjI1Yi1jYzYwLTRlYzctOTl" +
            "lYi1mZWY1MmE2NWU3NTUiLCJpZCI6ODUzMjksImlhdCI6MTc3NDM2MzExMX0.h7-nCLvk2LSvGUq0R7NQe82-4VhZKibIQNgs5mSI6mk";

        try {
            const viewer = new Cesium.Viewer(container, options);
            viewer.scene.globe.baseColor = Cesium.Color.TRANSPARENT;

            const esri = Cesium.ArcGisMapServerImageryProvider.fromBasemapType(1, {enablePickFeatures: false});
            const esrilayer = Cesium.ImageryLayer.fromProviderAsync(esri, {splitDirection: Cesium.SplitDirection.LEFT});
            viewer.imageryLayers.add(esrilayer);

            const nasa = Cesium.IonImageryProvider.fromAssetId(3812);
            const nasalayer = Cesium.ImageryLayer.fromProviderAsync(nasa, {splitDirection: Cesium.SplitDirection.RIGHT});
            viewer.imageryLayers.add(nasalayer);

            viewer.scene.splitPosition = 0.5;

            return viewer;
        } catch (error) {
            console.error(error);
            return null;
        }
    }
}

export default CesiumBegin;

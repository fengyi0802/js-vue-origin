import * as Cesium from 'cesium';

class CesiumWMS {
    static loadWMS(viewer, url, layers, styles = '', where = '1=1') {
        const options = {
            url: url,
            layers: layers,
            parameters: {
                service: 'WMS',
                version: '1.3.0',
                format: 'image/png',
                transparent: true,
                styles: styles,
                cql_filter: where,
            }
        };
        const provider = new Cesium.WebMapServiceImageryProvider(options);
        return viewer.imageryLayers.addImageryProvider(provider);
    }
}
export const loadWMS = CesiumWMS.loadWMS;


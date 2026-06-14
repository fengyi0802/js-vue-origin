import {createRouter, createWebHashHistory} from 'vue-router'
import ViewOne from "../views/ViewOne.vue";
import ViewTwo from "../views/ViewTwo.vue";
/**/
// import ArgoTrajectory from "../components/argotrajectory/ArgoTrajectory.vue";
// import Geolocation from '../components/geocoder/GeoCoder.vue'
// import {Geocoder} from "cesium";
/**/
const comone = {
    path:'/comone',
    name:"comone",
    component:ViewOne,
    meta:{
        title:'ComOne',
    },
}
const comtwo = {
    path:'/com/two/panel',
    name:"comtwo",
    component:ViewTwo,
    meta:{
        title:'ComTwo',
    },
};

const routes=[comone,comtwo];
const history=createWebHashHistory();

 const options={
     history:history,
     routes:routes,
 };

 const mainrouter=createRouter(options);
 /*--------------route guard----------------*/
function before_guard(to, from,next){
    document.title=to.meta.title;
    mainrouter.beforeEach(before_guard);
    next();
    console.log(to,'before_guard');
    // next(to.path);

//     if (can_login){
//         next("/main");
//     }
//     else{
//         next("/login");
//     }
// }
}
 export default mainrouter ;

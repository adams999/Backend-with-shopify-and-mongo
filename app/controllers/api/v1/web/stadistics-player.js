const { commonFunctions, db, validation } = global;
const mongoose = require("mongoose");
const axios = require("axios");

var cache = require("./cache");
var commonSettings = require("./../../../../../config/settings.json");
const requestHelper = require("../rulive/request-helper");

const prerenderToken = commonSettings.prerender_token;
const streamBaseUrl = commonSettings.stream_base_url;
const production = commonSettings.production;

module.exports = function (router) {
  router.post(
    "/set-stadistics-player",
    validation.bodyCheck,
    asyncMiddleware(async (req, res, next) => {
      req.body.ip = commonFunctions.getClientIP(req);
      console.log("PASO", req.body);

      let stadisticsPLayer = await db.StadisticsPlayer.create(req.body);

      res.http200({
        create: stadisticsPLayer,
      });
    })
  );

  router.post(
    "/get-play-stadistics",
    validation.bodyCheck,
    asyncMiddleware(async (req, res, next) => {
      console.log("PASO", req.body);
      let stadisticsPLayer = await db.StadisticsPlayer.aggregate([
        {
          $lookup: {
            from: "Streams", //Nombre de la colecccion a relacionar
            localField: "stream", //Nombre del campo de la coleccion actual
            foreignField: "_id", //Nombre del campo de la coleccion a relacionar
            as: "Streams", //Nombre del campo donde se insertara todos los documentos relacionados
          },
        },
        {
          $match: {
            $or: [{type:"playVideo"},{type:"playInitialVideo"},{type:"pauseVideo"},{type:"closeCart"},{type:"openCart"},{type:"closeWrapperProducts"},{type:"share"},{type:"purchase"},{type:"purchaseButtonPayment"}],
            stream: new mongoose.Types.ObjectId(req.body.streamId),
            "Streams.user": req.user._id,
            createAt: {
              $gte: new Date(req.body.initialDate),
              $lte: new Date(req.body.finalDate),
            },
          },
        },
        {
          $group: {
            _id: "$type",
            value: { $sum: 1 }
          },
        },
        {
          $project: {
            text: "$_id",
            value: 1,
            _id: 0,
          },
        },
      ]);

      let data = {
        data: [],
        labels: [],
      };

      for (const key in stadisticsPLayer) {
        if (Object.hasOwnProperty.call(stadisticsPLayer, key)) {
          const element = stadisticsPLayer[key];
            data.data.push(element.value);
            data.labels.push(element.text);
        }
      }
      console.log(data);

      res.http200({
        data: data,
      });
    })
  );

  router.post(
    "/get-info-stadistic-stream",
    validation.bodyCheck,
    asyncMiddleware(async (req, res, next) => {
      console.log("PASO", req.body);
      let stadisticsPLayer = await db.StadisticsPlayer.aggregate([
        {
          $lookup: {
            from: "Streams", //Nombre de la colecccion a relacionar
            localField: "stream", //Nombre del campo de la coleccion actual
            foreignField: "_id", //Nombre del campo de la coleccion a relacionar
            as: "Streams", //Nombre del campo donde se insertara todos los documentos relacionados
          },
        },
        {
          $match: {
            stream: new mongoose.Types.ObjectId(req.body.streamId),
            "Streams.user": req.user._id,
            createAt: {
              $gte: new Date(req.body.initialDate),
              $lte: new Date(req.body.finalDate),
            },
          },
        },
        {
          $group: {
            value: { $sum: 1 },
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createAt" } },
            _id: "$type",
          },
        },
        {
          $project: {
            type: 1,
            label: "$_id",
            text: "$value",
            _id: 0,
          },
        },
      ]);

      res.http200({
        data: stadisticsPLayer,
      });
    })
  );

  router.post(
    "/get-stadistic-stream-data",
    validation.bodyCheck,
    asyncMiddleware(async (req, res, next) => {
      console.log("PASO", req.body);

      //TOTAL DE EVENTOS POR STREAM
      let totalCollections = await db.StadisticsPlayer.find({
        stream: new mongoose.Types.ObjectId(req.body.streamId),
      }).count();

      ///PROMEDIO DE VISTAS
      let promedioVistas = await db.StadisticsPlayer.aggregate([
        {
          $lookup: {
            from: "Streams", //Nombre de la colecccion a relacionar
            localField: "stream", //Nombre del campo de la coleccion actual
            foreignField: "_id", //Nombre del campo de la coleccion a relacionar
            as: "Streams", //Nombre del campo donde se insertara todos los documentos relacionados
          },
        },
        {
          $match: {
            type: "finalVideo",
            stream: new mongoose.Types.ObjectId(req.body.streamId),
            "Streams.user": req.user._id,
            createAt: {
              $gte: new Date(req.body.initialDate),
              $lte: new Date(req.body.finalDate),
            },
          },
        },
        {
          $group: {
            _id: "$stream",
            avg: { $avg: { $divide: ["$time", 60] } },
            cantidad: { $sum: 1 },
            time: {$sum: {$divide:['$time',60]} }
          },
        },
        {
          $project: {
            type: 1,
            text: "$avg",
            label: "Average Visits (Min)",
            cantidad: 1,
            time: 1
          },
        },
      ]);
      promedioVistas[0].text = promedioVistas[0].text.toFixed(2);
      let viewsVideo = {
        label:"Views",
        text: promedioVistas[0].cantidad
      }
      let sumTimeVideo = {
        label:"Watch Time (Min)",
        text: promedioVistas[0].time.toFixed(2)
      }

      ///PROMEDIO DE Finalizacion
      let promedioFinalizacion = await db.StadisticsPlayer.aggregate([
        {
          $lookup: {
            from: "Streams", //Nombre de la colecccion a relacionar
            localField: "stream", //Nombre del campo de la coleccion actual
            foreignField: "_id", //Nombre del campo de la coleccion a relacionar
            as: "Streams", //Nombre del campo donde se insertara todos los documentos relacionados
          },
        },
        {
          $match: {
            type: "finalVideo",
            stream: new mongoose.Types.ObjectId(req.body.streamId),
            "Streams.user": req.user._id,
            createAt: {
              $gte: new Date(req.body.initialDate),
              $lte: new Date(req.body.finalDate),
            },
            "data.completeVideo": true,
          },
        },
        {
          $group: {
            _id: "$stream",
            avg: { $avg: "$time" },
            cantidad: { $sum: 1 },
          },
        },
        {
          $project: {
            type: 1,
            text: "$avg",
            label: "Average completion",
            cantidad: 1,
          },
        },
      ]);
      promedioFinalizacion[0].text =
        (
          (promedioFinalizacion[0].cantidad / promedioVistas[0].cantidad) *
          100
        ).toFixed(2) + " %";

      //COMPROMISO PROMEDIO POR USUARIO
      let compromiso = await db.StadisticsPlayer.aggregate([
        {
          $lookup: {
            from: "Streams", //Nombre de la colecccion a relacionar
            localField: "stream", //Nombre del campo de la coleccion actual
            foreignField: "_id", //Nombre del campo de la coleccion a relacionar
            as: "Streams", //Nombre del campo donde se insertara todos los documentos relacionados
          },
        },
        {
          $match: {
            type: "openVideo",
            stream: new mongoose.Types.ObjectId(req.body.streamId),
            "Streams.user": req.user._id,
            createAt: {
              $gte: new Date(req.body.initialDate),
              $lte: new Date(req.body.finalDate),
            },
          },
        },
        {
          $group: {
            _id: "$ip",
            cantidad: { $sum: 1 },
          },
        },
        {
          $group: {
            _id: null,
            avg: { $avg: "$cantidad" },
          },
        },
        {
          $project: {
            text: "$avg",
            label: "Average Commitment",
            cantidad: 1,
            _id: "$_id",
          },
        },
      ]);

      ///Rebote o debounce
      let debounce = await db.StadisticsPlayer.aggregate([
        {
          $lookup: {
            from: "Streams", //Nombre de la colecccion a relacionar
            localField: "stream", //Nombre del campo de la coleccion actual
            foreignField: "_id", //Nombre del campo de la coleccion a relacionar
            as: "Streams", //Nombre del campo donde se insertara todos los documentos relacionados
          },
        },
        {
          $match: {
            type: "bounceVideo",
            stream: new mongoose.Types.ObjectId(req.body.streamId),
            "Streams.user": req.user._id,
            createAt: {
              $gte: new Date(req.body.initialDate),
              $lte: new Date(req.body.finalDate),
            },
            "data.completeVideo": true,
          },
        },
        {
          $replaceRoot: {
            newRoot: {
              $mergeObjects: [{ $arrayElemAt: ["$data", 0] }, "$$ROOT"],
            },
          },
        },
        {
          $group: {
            _id: "$stream",
            cantidad: { $sum: 1 },
            avg: { $avg: { $divide: ["$timeDuration", 60] } },
          },
        },
        {
          $project: {
            type: 1,
            text: "$avg",
            label: "Average Debounce (Min)",
            cantidad: 1,
          },
        },
      ]);
      debounce[0].text = debounce[0].text.toFixed(2);

      res.http200({
        data: [
          viewsVideo,
          sumTimeVideo,
          promedioVistas[0],
          promedioFinalizacion[0],
          compromiso[0],
          debounce[0],
        ],
      });
    })
  );

  router.post(
    "/get-info-stadistic-products",
    validation.bodyCheck,
    asyncMiddleware(async (req, res, next) => {
      console.log("PASO", req.body);

      //total viewProduct
      let totalViewProduct = await db.StadisticsPlayer.find({
        stream: new mongoose.Types.ObjectId(req.body.streamId),
        createAt: {
          $gte: new Date(req.body.initialDate),
          $lte: new Date(req.body.finalDate),
        },
        type: "viewProduct",
      }).count();

      let viewProduct = await db.StadisticsPlayer.aggregate([
        {
          $lookup: {
            from: "Streams", //Nombre de la colecccion a relacionar
            localField: "stream", //Nombre del campo de la coleccion actual
            foreignField: "_id", //Nombre del campo de la coleccion a relacionar
            as: "Streams", //Nombre del campo donde se insertara todos los documentos relacionados
          },
        },
        {
          $lookup: {
            from: "Products", //Nombre de la colecccion a relacionar
            let: { productos: "$data.product.productId" }, //Nombre del campo de la coleccion actual
            pipeline: [{ $match: { $expr: { $in: ["$_id", "$$productos"] } } }], //Nombre del campo de la coleccion a relacionar
            as: "Products", //Nombre del campo donde se insertara todos los documentos relacionados
          },
        },
        {
          $match: {
            stream: new mongoose.Types.ObjectId(req.body.streamId),
            "Streams.user": req.user._id,
            createAt: {
              $gte: new Date(req.body.initialDate),
              $lte: new Date(req.body.finalDate),
            },
            type: "viewProduct",
          },
        },
        {
          $group: {
            _id: "$data.product.productId",
            cantidad: { $sum: 1 },
            nombre: { $first: "$data.product.productName" },
            img: { $first: "$Products.images.src" },
          },
        },
        {
          $project: {
            _id: { $arrayElemAt: ["$_id", 0] },
            name: { $arrayElemAt: ["$nombre", 0] },
            text: "$cantidad",
            urlImg: { $arrayElemAt: ["$img", 0] },
            label: "View Product",
            symbol: "%",
          },
        },
      ]);
      viewProduct.forEach((data) => {
        data.percent = ((data.text / totalViewProduct) * 100).toFixed(2);
      });

      //TOTAL addProductCart
      let totalProductCart = await db.StadisticsPlayer.find({
        stream: new mongoose.Types.ObjectId(req.body.streamId),
        createAt: {
          $gte: new Date(req.body.initialDate),
          $lte: new Date(req.body.finalDate),
        },
        type: "addProductCart",
      }).count();

      let productCart = await db.StadisticsPlayer.aggregate([
        {
          $lookup: {
            from: "Streams", //Nombre de la colecccion a relacionar
            localField: "stream", //Nombre del campo de la coleccion actual
            foreignField: "_id", //Nombre del campo de la coleccion a relacionar
            as: "Streams", //Nombre del campo donde se insertara todos los documentos relacionados
          },
        },
        {
          $lookup: {
            from: "Products", //Nombre de la colecccion a relacionar
            let: { productos: "$data.product.productId" }, //Nombre del campo de la coleccion actual
            pipeline: [{ $match: { $expr: { $in: ["$_id", "$$productos"] } } }], //Nombre del campo de la coleccion a relacionar
            as: "Products", //Nombre del campo donde se insertara todos los documentos relacionados
          },
        },
        {
          $match: {
            stream: new mongoose.Types.ObjectId(req.body.streamId),
            "Streams.user": req.user._id,
            createAt: {
              $gte: new Date(req.body.initialDate),
              $lte: new Date(req.body.finalDate),
            },
            type: "addProductCart",
          },
        },
        {
          $group: {
            _id: "$data.product.productId",
            cantidad: { $sum: 1 },
            nombre: { $first: "$data.product.productName" },
            img: { $first: "$Products.images.src" },
          },
        },
        {
          $project: {
            _id: { $arrayElemAt: ["$_id", 0] },
            name: { $arrayElemAt: ["$nombre", 0] },
            text: "$cantidad",
            urlImg: { $arrayElemAt: ["$img", 0] },
            label: "Add Product Cart",
            symbol: "%",
          },
        },
      ]);
      productCart.forEach((data) => {
        data.percent = ((data.text / totalProductCart) * 100).toFixed(2);
      });

      //TOTAL quantity purchase
      let totalQuatityPurchase = await db.StadisticsPlayer.find({
        stream: new mongoose.Types.ObjectId(req.body.streamId),
        createAt: {
          $gte: new Date(req.body.initialDate),
          $lte: new Date(req.body.finalDate),
        },
        type: "purchase",
      }).count();

      let quantityPurchase = await db.StadisticsPlayer.aggregate([
        {
          $lookup: {
            from: "Streams", //Nombre de la colecccion a relacionar
            localField: "stream", //Nombre del campo de la coleccion actual
            foreignField: "_id", //Nombre del campo de la coleccion a relacionar
            as: "Streams", //Nombre del campo donde se insertara todos los documentos relacionados
          },
        },
        {
          $lookup: {
            from: "Products", //Nombre de la colecccion a relacionar
            let: {
              productos: {
                $arrayElemAt: ["$data.products.productId", 0],
              },
            }, //Nombre del campo de la coleccion actual
            pipeline: [
              { $match: { $expr: { $in: ["$product_id", "$$productos"] } } },
            ], //Nombre del campo de la coleccion a relacionar
            as: "Products", //Nombre del campo donde se insertara todos los documentos relacionados
          },
        },
        {
          $match: {
            stream: new mongoose.Types.ObjectId(req.body.streamId),
            "Streams.user": req.user._id,
            createAt: {
              $gte: new Date(req.body.initialDate),
              $lte: new Date(req.body.finalDate),
            },
            type: "purchase",
          },
        },
        {
          $group: {
            _id: "$data.products.productId",
            cantidad: { $sum: 1 },
            totalCnt: {$first:"$data.shipping"},
            nombre: { $first: "$data.products.productName" },
            img: { $first: "$Products.images.src" },
            cantProduct: {
              $first: {
                $arrayElemAt: ["$data.products.productQuantity", 0],
              },
            },
            idProducts: { $first: "$Products._id" },
          },
        },
        {
          $project: {
            _id: { $arrayElemAt: ["$_id", 0] },
            nameAux: { $arrayElemAt: ["$nombre", 0] },
            text: "$cantidad",
            imagen: "$img",
            cantAux: "$cantProduct",
            label: "Quantity Payment",
            symbol: "%",
            products: "$Products",
            idProductAux: "$idProducts",
            totalCnt:{ $arrayElemAt: ["$totalCnt", 0] }
          },
        },
      ]);
      const quantityAux = [];
      quantityPurchase[0].urlImg = [];
      for (let i = 0; i < quantityPurchase[0].imagen.length; i++) {
        quantityPurchase[0].urlImg.push(quantityPurchase[0].imagen[i][0]);
      }
      quantityPurchase[0].idProductAux.forEach((element, index) => {
        quantityAux.push({
          _id: quantityPurchase[0].idProductAux[index],
          name: quantityPurchase[0].nameAux[index],
          text: quantityPurchase[0].cantAux[index],
          urlImg: [quantityPurchase[0].urlImg[index] ],
          label: "Quantity Payment",
          percent:(quantityPurchase[0].cantAux[index]/quantityPurchase[0].totalCnt*100).toFixed(2),
          symbol:"%"
        });
      });
      quantityPurchase = quantityAux;
      delete quantityAux;

      let products = await db.Streams.aggregate([
        {
          $match:{
            _id: new mongoose.Types.ObjectId(req.body.streamId),
            deleted: false
          }
        },
        {
          $project:{
            _id: null,
            products: "$products"
          }
        }
    ]);

      res.http200({
        data: {
          typesEvents:[
            { type: "viewProduct", total: totalViewProduct, data: viewProduct },
            {
              type: "addProductCart",
              total: totalProductCart,
              data: productCart,
            },
            {
              type: "Quantity Payment",
              total: totalQuatityPurchase,
              data: quantityPurchase,
            },
          ],
          products: products
        }
      });
    })
  );
};

var mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
global.chai = require('chai');
global.chaiHttp = require('chai-http');
chai.use(chaiHttp)
chai.use(require("chai-sorted"));
global.should = chai.should();
global.server = require('../../index');
let mongoServer;

before(async function () {
    mongoServer = new MongoMemoryServer();
    mongoServer
        .getConnectionString()
        .then((mongoUri) => {
            return mongoose.connect(mongoUri, (err) => {
                if (err) done(err);
            });
        })
        .then(async () => {
            await User.remove({})
        });
})

after(async function () {
    await mongoose.connection.close();
    await mongoose.disconnect();
    await mongoServer.stop();
})

require('./user_simu_test.js')
require('./account_simu_test.js')
require('./product_simu_test.js')
require('./video_simu_test.js')
require('./stream_simu_test.js')
require('./order_simu_test.js')
require('./companyInfo_simu_test.js')
require('./contactus_simu_test.js')


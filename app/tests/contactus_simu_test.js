describe('Contact-us', function () {
    describe('Contact-us tests', function () {
        describe("/send-contact-us-email", function () {
            it("should send an email to  hello@simustream.com", function (done) {
                let contactInfo = {
                    contactName: "saad",
                    contactEmail: " hello@simustream.com",
                    contactMessage: "Hey, there how are you."
                }
                chai.request(server)
                    .post('/api/v1/web/contact-us/send-contact-us-email')
                    .send(contactInfo)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.have.a.property('status')
                        res.body.should.have.a.property('body')
                        res.body.status.should.have.a.property('message').eql('Contact us email sent to hello@simustream.com')
                        done()
                    })
            })
        })
    })
})
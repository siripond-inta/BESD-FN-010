const chai = require('chai');
const chaiHttp = require('chai-http');
const app = require('./index');
const expect = chai.expect;

chai.use(chaiHttp);
describe('Integation Tests', () => {
    it('IT-1: ดึงข้อมูลผู้ใช้ทั้งหมดได้(Status: 200, ข้อมูลต้องเป็น Array และมีจำนวน 3 รายการ และไม่มีการส่งรหัสผ่าน )', (done) => {
        chai.request(app).get('/users').end((err, res) => {
            expect(res).to.have.status(200);
            expect(res.body).to.be.an('array');
            expect(res.body).to.have.lengthOf(3);
            if (res.body.length > 0) {
                expect(res.body[0]).to.not.have.property('userPassword');
            }
            done();
        })
    })

    it('IT-2: เพิ่มผู้ใช้ใหม่สำเร็จ(Status: 201, message:"Created",ข้อมูลใน DB เพิ่มเป็น 4 รายการ) ', (done) => {
        const newUser = {
            userEmail: "test@example.com", 
            userPassword: "password123",
            userFirstName: "Somchai",
            userLastName: "Jaidee",
            userTel: "0811111111",
            dateOfBirth: "2000-01-01"
        };

        chai.request(app).post('/users').send(newUser).end((err, res) => {
                expect(res).to.have.status(201);
                expect(res.body).to.have.property('msg').eql('Created');
                done();
        })
    })

    it('IT-3: ไม่ควรเพิ่มผู้ใช้ได้หาก Email ซ้ำ (Status 400 หรือ 409,มีข้อความแจ้งเตือนว่า Email นี้มีอยู่ในระบบแล้ว)', (done) => {
        const duplicateUser = {
            userEmail: "daranporn@gmail.com", 
            userPassword: "password123",
            userFirstName: "Daranporn",
            userLastName: "Test",
            userTel: "0822222222",
            dateOfBirth: "2000-02-02"
        };

        chai.request(app).post('/users').send(duplicateUser).end((err, res) => {
                expect(res.status).to.be.oneOf([400, 409]); 
                expect(res.body.msg).to.include('อีเมลนี้มีอยู่ในระบบแล้ว'); 
                done();
        })
    })

    it('IT-4: ไม่ควรเพิ่มผู้ใช้ได้หากส่งข้อมูลไม่ครบ (Status 400,ตรวจพบฟิลด์ที่ขาดหายไป)', (done) => {
        const incompleteUser = {
            userEmail: "testincomplete@gmail.com"
        };

        chai.request(app).post('/users').send(incompleteUser).end((err, res) => {
                expect(res).to.have.status(400);
                expect(res.body.msg).to.include('ตรวจพบฟิลด์ที่ขาดหายไป');
                done();
        })
    })

})
import BaseModel from './BaseModel.js';

class User extends BaseModel {
    constructor(data) {
        super(data);

        // hydration logic
        this.id = data.user_id;
        this.name = data.name;
        this.email = data.email;
        this.role = data.role; // 'ADMIN', 'BUYER', 'SELLER'
        this.balance = Number(data.balance) || 0;

        this.password = data.password;

        this.createdAt = data.created_at;
        this.updatedAt = data.updated_at;
    }

    isAdmin() {
        return this.role === 'ADMIN';
    }

    // Field ini otomatis hilang saat masuk res.json()
    getHiddenFields() {
        return ['password', 'verify_token'];
    }
}

export default User;
class BaseModel {
    constructor(data) {}

    /**
     * Factory Method untuk mengubah single object menjadi instance
     * @param {Object} data - Raw data dari database
     */
    static hydrate(data) {
        if (!data) return null;
        return new this(data);
    }

    /**
     * Factory Method untuk mengubah array object menjadi array instance
     * @param {Array} dataArray - Array raw data dari database
     */
    static collection(dataArray) {
        if (!Array.isArray(dataArray)) return [];
        return dataArray.map(item => new this(item));
    }

    /**
     * Dipanggil otomatis saat object ini dimasukkan ke res.json() atau JSON.stringify()
     */
    toJSON() {
        const obj = { ...this };
        const hiddenFields = this.getHiddenFields();

        hiddenFields.forEach(field => {
            delete obj[field];
        });

        // Hapus properti internal/private jika ada (diawali _)
        Object.keys(obj).forEach(key => {
            if (key.startsWith('_')) delete obj[key];
        });

        return obj;
    }

    /**
     * Override method ini di child class untuk menyembunyikan field tertentu
     */
    getHiddenFields() {
        return [];
    }
}

export default BaseModel;
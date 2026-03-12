import admin from "../services/firebaseAdmin.js";

const db = admin.firestore();

/**
 * Save certificate configuration to Firestore (settings/certificateConfig)
 * This uses the admin SDK to bypass client-side permission issues.
 */
export const saveCertificateConfig = async (req, res) => {
    try {
        const config = req.body;

        if (!config) {
            return res.status(400).json({ message: "Configuration data is required" });
        }

        // Reference to the settings/certificateConfig document
        const docRef = db.collection("settings").doc("certificateConfig");

        // Save to Firestore
        await docRef.set(config);

        console.log("✓ Certificate configuration saved via Backend Admin Proxy");

        return res.status(200).json({
            success: true,
            message: "Certificate configuration saved successfully via Admin Proxy!"
        });
    } catch (error) {
        console.error("❌ Error saving certificate config via Admin Proxy:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to save configuration: " + error.message
        });
    }
};

/**
 * Get certificate configuration from Firestore
 */
export const getCertificateConfig = async (req, res) => {
    try {
        const docRef = db.collection("settings").doc("certificateConfig");
        const docSnap = await docRef.get();

        if (docSnap.exists) {
            return res.status(200).json(docSnap.data());
        } else {
            // Return defaults if not found
            return res.status(200).json({
                title: "Certificate of Achievement",
                logoUrl: "",
                templateUrl: "",
                signatureUrl: "",
                authorityName: "Director of Education",
                issuerName: "Shnoor LMS",
            });
        }
    } catch (error) {
        console.error("❌ Error fetching certificate config via Admin Proxy:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch configuration"
        });
    }
};

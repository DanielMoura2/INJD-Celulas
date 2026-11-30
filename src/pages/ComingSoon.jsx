function ComingSoon({ title }) {
    return (
        <div style={{
            padding: "30px",
            background: "white",
            borderRadius: "12px"
        }}>
            <h1>{title}</h1>

            <p style={{ marginTop: "12px", color: "#64748b" }}>
                Esta funcionalidade será desenvolvida em breve.
            </p>
        </div>
    );
}

export default ComingSoon;
function Footer() {
  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        right: 0,
        padding: "10px",
        backgroundColor: "transparent",
        borderTopLeftRadius: "5px",
        zIndex: 1000,
        fontSize: "12px",
        color: "gray",
        fontWeight: "400",
        fontSizeAdjust: "0.8",
        textAlign: "right",
        fontStyle: "italic",
      }}
    >
      {process.env.NEXT_PUBLIC_VERSION}
    </div>
  );
}

export default Footer;

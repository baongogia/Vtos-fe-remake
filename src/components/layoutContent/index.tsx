import React from "react";
import CloseOpenModal from "../closeOpenModal";

type sizeArray = [number, number];

type LayoutContentProps = {
  layoutType: number;
  content1: React.ReactNode; // Content for the left section
  content2?: React.ReactNode; // Content for the right section
  content3?: React.ReactNode; // Content for the bottom section
  content4?: React.ReactNode; // Content for the bottest section
<<<<<<< src/components/layoutContent/index.tsx
  sizeAdjust?: sizeArray; // Optional size adjustment
  fullScreen?: boolean; // Optional full size adjustment
=======
  option?:{
      sizeAdjust?: sizeArray // Optional size adjustment
      floatButton?: boolean // Optional full size adjustment
  }
>>>>>>> src/components/layoutContent/index.tsx
};

function LayoutContent({
  layoutType,
  content1,
  content2,
  content3,
  content4,
<<<<<<< src/components/layoutContent/index.tsx
  sizeAdjust,
  fullScreen = true,
}: LayoutContentProps) {
  let defaultLeft = 1.8;
  let defaultRight = 8.2;
  if (sizeAdjust) {
    defaultLeft = sizeAdjust[0];
    defaultRight = sizeAdjust[1];
  }
=======
  option
}: LayoutContentProps) {
  let defaultLeft = 1.8;
  let defaultRight = 8.2;
>>>>>>> src/components/layoutContent/index.tsx
  //layout đơn
  if (layoutType === 1) {
    return (
      <section
        style={{
          width: "auto",
          height: "auto",
          backgroundColor: "#fff",
          padding: "12px",
          borderRadius: "10px",
        }}
      >
        {content1}
      </section>
    );
    //layout trái phải
  } else if (layoutType === 2) {
    defaultLeft = 6.5;
    defaultRight = 3.5;
    if (option?.sizeAdjust) {
      defaultLeft = option.sizeAdjust[0];
      defaultRight = option.sizeAdjust[1];
    }
    return (
<<<<<<< src/components/layoutContent/index.tsx
      <CloseOpenModal layoutType={2}>
=======
      <CloseOpenModal layoutType={2} floatButton={option?.floatButton}>
      <section
        style={{
          display: "flex",
          gap: "12px",
          backgroundColor: "transparent",
          borderRadius: "10px",
        }}
      >
>>>>>>> src/components/layoutContent/index.tsx
        <section
          style={{
            display: "flex",
            gap: "12px",
            backgroundColor: "transparent",
            borderRadius: "10px",
          }}
        >
          <section
            className="content1"
            style={{
              flex: defaultLeft,
              padding: "12px",
              width: "65%",
              height: "auto",
              backgroundColor: "#fff",
              borderRadius: "10px",
            }}
          >
            {content1} {/* Left content */}
          </section>
          <section
            className="content2"
            style={{
              flex: defaultRight,
              width: "35%",
              height: "fit-content",
              padding: "12px",
              backgroundColor: "#fff",
              borderRadius: "10px",
            }}
          >
            {content2} {/* Right content */}
          </section>
        </section>
      </CloseOpenModal>
    );
    //layout trên dưới
  } else if (layoutType === 3) {
    return (
<<<<<<< src/components/layoutContent/index.tsx
      <CloseOpenModal layoutType={3} fullScreen={fullScreen}>
=======
      <CloseOpenModal layoutType={3} floatButton={option?.floatButton}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          borderRadius: "10px",
          gap: "12px",
        }}
      >
>>>>>>> src/components/layoutContent/index.tsx
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            borderRadius: "10px",
            gap: "12px",
          }}
        >
          <div
            className="content1"
            style={{
              flex: 2,
              backgroundColor: "#fff",
              height: "auto",
              padding: "12px",
              borderRadius: "10px",
            }}
          >
            <div className="feature">{/* Thêm xóa lưu ở đây */}</div>
            {content1}
          </div>
          <div
            className="content2"
            style={{
              flex: 8,
              backgroundColor: "#fff",
              padding: "12px",
              borderRadius: "10px",
            }}
          >
            {content2}
          </div>
        </div>
      </CloseOpenModal>
    );
  } else if (layoutType === 4) {
    return (
<<<<<<< src/components/layoutContent/index.tsx
      <CloseOpenModal layoutType={4} fullScreen={fullScreen}>
=======
      <CloseOpenModal layoutType={4} floatButton={option?.floatButton}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          borderRadius: "10px",
          gap: "12px",
        }}
      >
>>>>>>> src/components/layoutContent/index.tsx
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            borderRadius: "10px",
            gap: "12px",
          }}
        >
          <div
            className="content1"
            style={{
              flex: 7,
              backgroundColor: "#fff",
              height: "auto",
              padding: "12px",
              borderRadius: "10px",
            }}
          >
            {content1}
          </div>
          <div
            className="content2"
            style={{
              flex: 3,
              backgroundColor: "#fff",
              height: "auto",
              padding: "12px",
              borderRadius: "10px",
            }}
          >
            <div className="feature">{/* Thêm xóa lưu ở đây */}</div>
            {content2}
          </div>
        </div>
      </CloseOpenModal>
    );
  } else if (layoutType === 5) {
<<<<<<< src/components/layoutContent/index.tsx
    return (
      <CloseOpenModal layoutType={5}>
        <div
=======
    if (option?.sizeAdjust) {
      defaultLeft = option.sizeAdjust[0];
      defaultRight = option.sizeAdjust[1];
    }
    return (  
      <CloseOpenModal layoutType={5} floatButton={option?.floatButton}>
      <div
        style={{
          display: "flex",
          borderRadius: "10px",
          gap: "12px",
        }}
      >
        <div className="content1"
          style={{
            flex: defaultLeft,
            backgroundColor: "#fff",
            height: "auto",
            padding: "12px",
            borderRadius: "10px",
          }}
        >
          {content1}
        </div>
        <div className="content2"
          style={{
            flex: defaultRight,
            backgroundColor: "#fff",
            height: "auto",
            maxHeight: "950px",
            padding: "12px",
            borderRadius: "10px",
            overflow: "auto",
          }}
        >
          <div className="feature">{/* Thêm xóa lưu ở đây */}</div>
          {content2}
        </div>
      </div>
      </CloseOpenModal>
    );
  } else if (layoutType === 6) {
    return (
      <CloseOpenModal layoutType={6} floatButton={option?.floatButton}>
      <section
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          backgroundColor: "transparent",
          borderRadius: "10px",
        }}
      >
        {/* Flex container for content1 and content2 */}
        <section
>>>>>>> src/components/layoutContent/index.tsx
          style={{
            display: "flex",
            borderRadius: "10px",
            gap: "12px",
          }}
        >
          <div
            className="content1"
            style={{
              flex: defaultLeft,
              backgroundColor: "#fff",
              height: "auto",
              padding: "12px",
              borderRadius: "10px",
            }}
          >
            {content1}
          </div>
          <div
            className="content2"
            style={{
              flex: defaultRight,
              backgroundColor: "#fff",
              height: "auto",
              maxHeight: "950px",
              padding: "12px",
              borderRadius: "10px",
              overflow: "auto",
            }}
          >
            <div className="feature">{/* Thêm xóa lưu ở đây */}</div>
            {content2}
          </div>
        </div>
      </CloseOpenModal>
    );
  } else if (layoutType === 6) {
    return (
<<<<<<< src/components/layoutContent/index.tsx
      <CloseOpenModal layoutType={6} fullScreen={fullScreen}>
=======
      <CloseOpenModal layoutType={7} floatButton={option?.floatButton}>
      <section
        style={{
          display: "flex",
          gap: "12px",
          backgroundColor: "transparent",
          borderRadius: "10px",
        }}
      >
>>>>>>> src/components/layoutContent/index.tsx
        <section
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            backgroundColor: "transparent",
            borderRadius: "10px",
          }}
        >
          {/* Flex container for content1 and content2 */}
          <section
            style={{
              display: "flex",
              gap: "12px",
            }}
          >
            <section
              className="content1"
              style={{
                flex: 6.5,
                padding: "12px",
                width: "65%",
                height: "auto",
                backgroundColor: "#fff",
                borderRadius: "10px",
              }}
            >
              {content1} {/* Left content */}
            </section>
            <section
              className="content2"
              style={{
                flex: 3.5,
                width: "35%",
                height: "fit-content",
                padding: "12px",
                backgroundColor: "#fff",
                borderRadius: "10px",
              }}
            >
              {content2} {/* Right content */}
            </section>
          </section>

          {/* Bottom section for content3 */}
          <section
            className="content3"
            style={{
              width: "auto",
              height: "auto",
              backgroundColor: "#fff",
              padding: "12px",
              borderRadius: "10px",
            }}
          >
            {content3} {/* Bottom content */}
          </section>
          <section
            className="content4"
            style={{
              width: "auto",
              height: "auto",
              backgroundColor: "#fff",
              padding: "12px",
              borderRadius: "10px",
            }}
          >
            {content4} {/* Bottom content */}
          </section>
        </section>
      </CloseOpenModal>
    );
  } else if (layoutType === 7) {
    return (
<<<<<<< src/components/layoutContent/index.tsx
      <CloseOpenModal layoutType={7} fullScreen={fullScreen}>
=======
      <CloseOpenModal layoutType={8} floatButton={option?.floatButton}>
      <section>
        <section
          className="content1"
          style={{
            width: "100%",
            backgroundColor: "#fff",
            padding: "12px",
            marginBottom: "12px",
            borderRadius: "10px",
            border: "1px solid #e0e0e0",
          }}
        >
          {content1}
        </section>
>>>>>>> src/components/layoutContent/index.tsx
        <section
          style={{
            display: "flex",
            gap: "12px",
            backgroundColor: "transparent",
            borderRadius: "10px",
          }}
        >
          <section
            style={{
              flex: 7,
              width: "70%",
              borderRadius: "10px",
            }}
          >
            <section
              className="content1"
              style={{
                width: "100%",
                backgroundColor: "#fff",
                padding: "12px",
                borderRadius: "10px",
                border: "1px solid #e0e0e0",
              }}
            >
              {content1}
            </section>
            <section
              className="content2"
              style={{
                width: "100%",
                backgroundColor: "#fff",
                padding: "12px",
                border: "1px solid #e0e0e0",
                marginTop: "12px",
                borderRadius: "10px",
              }}
            >
              {content2}
            </section>
            <section
              className="content3"
              style={{
                width: "100%",
                backgroundColor: "#fff",
                padding: "12px",
                marginTop: "12px",
                border: "1px solid #e0e0e0",
                borderRadius: "10px",
              }}
            >
              {content3}
            </section>
          </section>

          <section
            className="content4"
            style={{
              flex: 3,
              width: "30%",
              height: "fit-content",
              padding: "12px",
              border: "1px solid #e0e0e0",
              backgroundColor: "#fff",
              borderRadius: "10px",
            }}
          >
            {content4}
          </section>
        </section>
      </CloseOpenModal>
    );
  } else if (layoutType === 8) {
    return (
<<<<<<< src/components/layoutContent/index.tsx
      <CloseOpenModal layoutType={8} fullScreen={fullScreen}>
        <section>
          <section
            className="content1"
            style={{
              width: "100%",
              backgroundColor: "#fff",
              padding: "12px",
              marginBottom: "12px",
              borderRadius: "10px",
              border: "1px solid #e0e0e0",
            }}
          >
            {content1}
          </section>
=======
      <CloseOpenModal layoutType={9} floatButton={option?.floatButton}>
      <section>
        <section
          className="content1"
          style={{
            width: "100%",
            backgroundColor: "#fff",
            padding: "12px",
            marginBottom: "12px",
            borderRadius: "10px",
            border: "1px solid #e0e0e0",
          }}
        >
          {content1}
        </section>
        <section
          style={{
            display: "flex",
            gap: "12px",
            backgroundColor: "transparent",
            borderRadius: "10px",
          }}
        >
>>>>>>> src/components/layoutContent/index.tsx
          <section
            style={{
              display: "flex",
              gap: "12px",
              backgroundColor: "transparent",
              borderRadius: "10px",
            }}
          >
            <section
              style={{
                flex: 7,
                width: "70%",
                borderRadius: "10px",
              }}
            >
              <section
                className="content2"
                style={{
                  width: "100%",
                  backgroundColor: "#fff",
                  padding: "12px",
                  border: "1px solid #e0e0e0",
                  borderRadius: "10px",
                }}
              >
                {content2}
              </section>
              <section
                className="content3"
                style={{
                  width: "100%",
                  backgroundColor: "#fff",
                  padding: "12px",
                  marginTop: "12px",
                  border: "1px solid #e0e0e0",
                  borderRadius: "10px",
                }}
              >
                {content3}
              </section>
            </section>

            <section
              className="content4"
              style={{
                flex: 3,
                width: "30%",
                height: "fit-content",
                padding: "12px",
                border: "1px solid #e0e0e0",
                backgroundColor: "#fff",
                borderRadius: "10px",
              }}
            >
              {content4}
            </section>
          </section>
        </section>
      </CloseOpenModal>
    );
  } else if (layoutType === 9) {
    return (
      <CloseOpenModal layoutType={9} fullScreen={fullScreen}>
        <section>
          <section
            className="content1"
            style={{
              width: "100%",
              backgroundColor: "#fff",
              padding: "12px",
              marginBottom: "12px",
              borderRadius: "10px",
              border: "1px solid #e0e0e0",
            }}
          >
            {content1}
          </section>
          <section
            style={{
              display: "flex",
              gap: "12px",
              backgroundColor: "transparent",
              borderRadius: "10px",
            }}
          >
            <section
              style={{
                flex: 7,
                width: "70%",
                borderRadius: "10px",
              }}
            >
              <section
                className="content2"
                style={{
                  width: "100%",
                  backgroundColor: "#fff",
                  padding: "12px",
                  border: "1px solid #e0e0e0",
                  borderRadius: "10px",
                }}
              >
                {content2}
              </section>
              <section
                className="content3"
                style={{
                  width: "100%",
                  backgroundColor: "#fff",
                  padding: "12px",
                  marginTop: "12px",
                  border: "1px solid #e0e0e0",
                  borderRadius: "10px",
                }}
              >
                {content3}
              </section>
            </section>
          </section>
        </section>
      </CloseOpenModal>
    );
  } else if (layoutType === 10) {
    return (
<<<<<<< src/components/layoutContent/index.tsx
      <CloseOpenModal layoutType={10} fullScreen={fullScreen}>
        <section>
=======
      <CloseOpenModal layoutType={10} floatButton={option?.floatButton}>
      <section>
        <section
          className="content1"
          style={{
            width: "100%",
            backgroundColor: "#fff",
            padding: "12px",
            marginBottom: "12px",
            borderRadius: "10px",
            border: "1px solid #e0e0e0",
          }}
        >
          {content1}
        </section>
        <section
          style={{
            display: "flex",
            gap: "12px",
            backgroundColor: "transparent",
            borderRadius: "10px",
          }}
        >
>>>>>>> src/components/layoutContent/index.tsx
          <section
            className="content1"
            style={{
              width: "100%",
              backgroundColor: "#fff",
              padding: "12px",
              marginBottom: "12px",
              borderRadius: "10px",
              border: "1px solid #e0e0e0",
            }}
          >
            {content1}
          </section>
          <section
            style={{
              display: "flex",
              gap: "12px",
              backgroundColor: "transparent",
              borderRadius: "10px",
            }}
          >
            <section
              style={{
                width: "100%",
                display: "flex",
                gap: 12,
                borderRadius: "10px",
              }}
            >
              <section
                className="content2"
                style={{
                  flex: 2,
                  width: "20%",
                  backgroundColor: "#fff",
                  padding: "12px",
                  border: "1px solid #e0e0e0",
                  borderRadius: "10px",
                }}
              >
                {content2}
              </section>
              <section
                className="content3"
                style={{
                  backgroundColor: "#fff",
                  padding: "12px",
                  flex: 8,
                  width: "80%",
                  border: "1px solid #e0e0e0",
                  borderRadius: "10px",
                }}
              >
                {content3}
              </section>
            </section>
          </section>
          {content4 && (
            <section
              className="content4"
              style={{
                backgroundColor: "#fff",
                padding: "12px",
                marginTop: 12,
                width: "100%",
                border: "1px solid #e0e0e0",
                borderRadius: "10px",
              }}
            >
              {content4}
            </section>
          )}
        </section>
      </CloseOpenModal>
    );
  } else if (layoutType === 11) {
    return (
      <CloseOpenModal layoutType={11} fullScreen={fullScreen}>
        <section>
          <section
            className="content1"
            style={{
              width: "100%",
              backgroundColor: "#fff",
              padding: "12px",
              marginBottom: "12px",
              borderRadius: "10px",
              border: "1px solid #e0e0e0",
            }}
          >
            {content1}
          </section>
<<<<<<< src/components/layoutContent/index.tsx
=======
        )}
      </section>
      </CloseOpenModal>
    );
  } else if (layoutType === 11) {
    return (
      <CloseOpenModal layoutType={11} floatButton={option?.floatButton}>
      <section>
        <section
          className="content1"
          style={{
            width: "100%",
            backgroundColor: "#fff",
            padding: "12px",
            marginBottom: "12px",
            borderRadius: "10px",
            border: "1px solid #e0e0e0",
          }}
        >
          {content1}
        </section>
        <section
          style={{
            display: "flex",
            gap: "12px",
            backgroundColor: "transparent",
            borderRadius: "10px",
          }}
        >
>>>>>>> src/components/layoutContent/index.tsx
          <section
            style={{
              display: "flex",
              gap: "12px",
              backgroundColor: "transparent",
              borderRadius: "10px",
            }}
          >
            <section
              style={{
                width: "100%",
                display: "flex",
                gap: 12,
                borderRadius: "10px",
              }}
            >
              <section
                className="content2"
                style={{
                  flex: 6.5,
                  width: "20%",
                  backgroundColor: "#fff",
                  padding: "12px",
                  border: "1px solid #e0e0e0",
                  borderRadius: "10px",
                }}
              >
                {content2}
              </section>
              <section
                className="content3"
                style={{
                  backgroundColor: "#fff",
                  padding: "12px",
                  flex: 3.5,
                  width: "80%",
                  border: "1px solid #e0e0e0",
                  borderRadius: "10px",
                }}
              >
                {content3}
              </section>
            </section>
          </section>
        </section>
      </CloseOpenModal>
    );
  } else if (layoutType === 12) {
    return (
      <CloseOpenModal layoutType={12} floatButton={option?.floatButton}>
      <section>
        <section
          className="content1"
          style={{
            width: "100%",
            backgroundColor: "#fff",
            padding: "12px",
            marginBottom: "12px",
            borderRadius: "10px",
            border: "1px solid #e0e0e0",
          }}
        >
          {content1}
        </section>
        <section
          style={{
            display: "flex",
            gap: "12px",
            backgroundColor: "transparent",
            borderRadius: "10px",
          }}
        >
          <section
            style={{
              width: "100%",
              display: "flex",
              gap: 12,
              borderRadius: "10px",
            }}
          >
            <section
            className="content2"
              style={{
                flex: 5,
                width: "20%",
                backgroundColor: "#fff",
                padding: "12px",
                border: "1px solid #e0e0e0",
                borderRadius: "10px",
              }}
            >
              {content2}
            </section>
            <section
            className="content3"
              style={{
                backgroundColor: "#fff",
                padding: "12px",
                flex: 5,
                width: "80%",
                border: "1px solid #e0e0e0",
                borderRadius: "10px",
              }}
            >
              {content3}
            </section>
          </section>
        </section>
      </section>
      </CloseOpenModal>
    );
  } else if (layoutType === 13) {
    return (
<<<<<<< src/components/layoutContent/index.tsx
      <CloseOpenModal layoutType={13} fullScreen={fullScreen}>
        <section>
=======
      <CloseOpenModal layoutType={13} floatButton={option?.floatButton}>
      <section>
        <section
          className="content1"
          style={{
            width: "100%",
            backgroundColor: "#fff",
            padding: "12px",
            marginBottom: "12px",
            borderRadius: "10px",
            border: "1px solid #e0e0e0",
          }}
        >
          {content1}
        </section>
        <section
          style={{
            display: "flex",
            gap: "12px",
            backgroundColor: "transparent",
            borderRadius: "10px",
          }}
        >
>>>>>>> src/components/layoutContent/index.tsx
          <section
            className="content1"
            style={{
              width: "100%",
              backgroundColor: "#fff",
              padding: "12px",
              marginBottom: "12px",
              borderRadius: "10px",
              border: "1px solid #e0e0e0",
            }}
          >
            {content1}
          </section>
          <section
            style={{
              display: "flex",
              gap: "12px",
              backgroundColor: "transparent",
              borderRadius: "10px",
            }}
          >
            <section
              style={{
                width: "100%",
                display: "flex",
                gap: 12,
                borderRadius: "10px",
              }}
            >
              <section
                className="content2"
                style={{
                  flex: 2,
                  width: "30%",
                  backgroundColor: "#fff",
                  padding: "12px",
                  border: "1px solid #e0e0e0",
                  borderRadius: "10px",
                }}
              >
                {content2}
              </section>
              <section
                className="content3"
                style={{
                  backgroundColor: "#fff",
                  padding: "12px",
                  flex: 8,
                  width: "70%",
                  border: "1px solid #e0e0e0",
                  borderRadius: "10px",
                }}
              >
                {content3}
              </section>
            </section>
          </section>
          {content4 && (
            <section
              className="content4"
              style={{
                backgroundColor: "#fff",
                padding: "12px",
                marginTop: 12,
                width: "100%",
                border: "1px solid #e0e0e0",
                borderRadius: "10px",
              }}
            >
              {content4}
            </section>
          )}
        </section>
      </CloseOpenModal>
    );
  } else if (layoutType === 14) {
    return (
      <CloseOpenModal layoutType={14} floatButton={option?.floatButton}>
      <section>
        <section
          className="content1"
          style={{
            width: "100%",
            backgroundColor: "#fff",
            padding: "12px",
            marginBottom: "12px",
            borderRadius: "10px",
            border: "1px solid #e0e0e0",
          }}
        >
          {content1}
        </section>
        <section
          style={{
            display: "flex",
            gap: "12px",
            backgroundColor: "transparent",
            borderRadius: "10px",
          }}
        >
          <section
            style={{
              width: "100%",
              display: "flex",
              gap: 12,
              borderRadius: "10px",
            }}
          >
            <section
              className="content2"
              style={{
                flex: 3,
                width: "30%",
                backgroundColor: "#fff",
                padding: "12px",
                border: "1px solid #e0e0e0",
                borderRadius: "10px",
              }}
            >
              {content2}
            </section>
            <section
              className="content3"
              style={{
                backgroundColor: "#fff",
                padding: "12px",
                flex: 3,
                width: "70%",
                border: "1px solid #e0e0e0",
                borderRadius: "10px",
              }}
            >
              {content3}
            </section>

            <section
              className="content4"
              style={{
                flex: 3,
                width: "30%",
                backgroundColor: "#fff",
                padding: "12px",
                border: "1px solid #e0e0e0",
                borderRadius: "10px",
              }}
            >
              {content4}
            </section>
          </section>
        </section>
      </section>
      </CloseOpenModal>
    );

  } 
     
    );
=======
    
>>>>>>> src/components/layoutContent/index.tsx
  }
  return null;
}

export default LayoutContent;

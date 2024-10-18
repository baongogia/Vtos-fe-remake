import { Col, Row } from "antd";
import "./index.scss";

const listModule = JSON.parse(
  `[{\"module_code\": \"CA\", \"module_name\": \"Category\"},{\"module_code\": \"OM\", \"module_name\": \"Operation Management\"},{\"module_code\": \"MC\", \"module_name\": \"Monitoring and Control\"},{\"module_code\": \"YARD\", \"module_name\": \"Yard Planning\"}, {\"module_code\": \"SHIP\", \"module_name\": \"Ship Planning\"},{\"module_code\": \"CD\", \"module_name\": \"Change Data\"},{\"module_code\": \"BERTH\", \"module_name\": \"Berth Planning\"}, {\"module_code\": \"HIS\", \"module_name\": \"His Viewer\"},{\"module_code\": \"RP\", \"module_name\": \"Report\"},{\"module_code\": \"EDI\", \"module_name\": \"Electronic Data Interchange\"}]`
);


const ChooseCategory: React.FC = () => {
  return (
    <Row gutter={16}>
      {listModule.map((module, index: number) => (
        <Col className="gutter-row" key={index} span={12}>
          <div className="cate-name">{module.module_name}</div>
        </Col>
      ))}
    </Row>
  );
};

export default ChooseCategory;

import { Theme, useTheme } from '@mui/material/styles';
import * as React from 'react';
import OutlinedInput from '@mui/material/OutlinedInput';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select, { SelectChangeEvent } from '@mui/material/Select';

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 128,
    },
  },
};

const names = ['4-digit', '6-digit', '8-digit'];

function getStyles(name: string, personName: string[], theme: Theme) {
  return {
    fontWeight: personName.includes(name)
      ? theme.typography.fontWeightMedium
      : theme.typography.fontWeightRegular,
    color: 'white', // Set text color to white for each MenuItem
  };
}

interface ServiceButtonProps {
  placeholder: string;
  backgroundColor?: string; // Button background color
  textColor?: string; // Text color
  width?: number; // Button width
  height?: number; // Button height
}

const ServiceButton: React.FC<ServiceButtonProps> = ({
  placeholder,
  backgroundColor = '#118959',
  textColor = 'white',
  width = 145,
  height = 35,
}) => {
  const theme = useTheme();
  const [personName, setPersonName] = React.useState<string[]>([]);

  const handleChange = (event: SelectChangeEvent<typeof personName>) => {
    const {
      target: { value },
    } = event;
    setPersonName(
      typeof value === 'string' ? value.split(',') : value
    );
  };

  return (
    <FormControl>
      <Select
        multiple
        displayEmpty
        value={personName}
        onChange={handleChange}
        input={
          <OutlinedInput
            sx={{
              //  border: 'none',
              //  borderRadius: 30,
              backgroundColor: backgroundColor,
              padding: '5px 15px',
              height: height,
              width: width,
              '& input': { display: 'none' },
            }}
          />
        }
        MenuProps={MenuProps}
        renderValue={(selected) =>
          (selected as string[]).length > 0
            ? `Selected: ${(selected as string[]).join(', ')}`
            : placeholder
        }
        sx={{
           borderRadius: 2,
          backgroundColor: backgroundColor,
          height: height,
          minWidth: width,
          color: textColor,
        }}
      >
        {names.map((name) => (
          <MenuItem
            key={name}
            value={name}
            style={getStyles(name, personName, theme)}
          >
            {name}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};
export default ServiceButton;